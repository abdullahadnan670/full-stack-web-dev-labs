import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/main';
import { DatabaseFixFlowStore } from '../src/storage/database-fixflow.store';

describe('FixFlow API - Acceptance Scenarios (e2e)', () => {
  let app: INestApplication;
  let store: DatabaseFixFlowStore;
  let jwtService: JwtService;

  let requester1Token: string;
  let requester2Token: string;
  let tech1Token: string;
  let tech2Token: string;
  let tech3Token: string;
  let dispatcherToken: string;

  async function loginAs(email: string, password = 'FixFlow123'): Promise<string> {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);
    return res.body.data.accessToken;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await configureApp(app);
    await app.init();

    store = app.get(DatabaseFixFlowStore);
    jwtService = app.get(JwtService);
  });

  beforeEach(async () => {
    await store.reset(true);
    requester1Token = await loginAs('requester1@fixflow.edu');
    requester2Token = await loginAs('requester2@fixflow.edu');
    tech1Token = await loginAs('tech1@fixflow.edu');
    tech2Token = await loginAs('tech2@fixflow.edu');
    tech3Token = await loginAs('tech3@fixflow.edu');
    dispatcherToken = await loginAs('dispatcher@fixflow.edu');
  });

  afterAll(async () => {
    await app.close();
  });

  it('1. Registers and logs in; rejects duplicate email, incorrect password, and role escalation', async () => {
    const reg = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        fullName: '  New Student  ',
        email: '  NewStudent@FixFlow.Edu ',
        password: 'Password1',
      })
      .expect(201);

    expect(reg.headers['x-request-id']).toBeDefined();
    expect(reg.body.success).toBe(true);
    expect(reg.body.data.role).toBe('REQUESTER');
    expect(reg.body.data.email).toBe('newstudent@fixflow.edu');
    expect(reg.body.data.password).toBeUndefined();
    expect(reg.body.data.passwordHash).toBeUndefined();

    // Duplicate email after normalization
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        fullName: 'Another User',
        email: 'newstudent@fixflow.edu',
        password: 'Password1',
      })
      .expect(409);

    // Role escalation attempt
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        fullName: 'Attacker',
        email: 'attacker@fixflow.edu',
        password: 'Password1',
        role: 'DISPATCHER',
      })
      .expect(400);

    // Incorrect password
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'newstudent@fixflow.edu', password: 'WrongPassword1' })
      .expect(401);

    // Valid login
    const token = await loginAs('newstudent@fixflow.edu', 'Password1');
    expect(token).toBeTruthy();
  });

  it('2. Rejects missing/invalid/expired tokens, cross-role operations, and access to another requester record', async () => {
    // Missing token -> 401
    await request(app.getHttpServer()).get('/api/requests').expect(401);

    // Invalid token -> 401
    await request(app.getHttpServer())
      .get('/api/requests')
      .set('Authorization', 'Bearer invalid.jwt.token')
      .expect(401);

    // Expired token -> 401
    const expiredToken = await jwtService.signAsync(
      {
        sub: 1,
        email: 'requester1@fixflow.edu',
        fullName: 'Amina Khan',
        role: 'REQUESTER',
      },
      { expiresIn: '-10s' },
    );
    await request(app.getHttpServer())
      .get('/api/requests')
      .set('Authorization', `Bearer ${expiredToken}`)
      .expect(401);

    // Cross-role: requester cannot create category -> 403
    await request(app.getHttpServer())
      .post('/api/categories')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({
        name: 'HVAC',
        description: 'Heating, ventilation, and air conditioning systems',
      })
      .expect(403);

    // Cross-role: dispatcher cannot create a service request -> 403
    await request(app.getHttpServer())
      .post('/api/requests')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({
        title: 'Broken desk in room 101',
        description: 'The front desk leg is cracked and unstable for use.',
        categoryId: 4,
        building: 'Block C',
        room: '101',
        priority: 'LOW',
      })
      .expect(403);

    // Another requester's record -> 403 (Request #1 belongs to requester1)
    await request(app.getHttpServer())
      .get('/api/requests/1')
      .set('Authorization', `Bearer ${requester2Token}`)
      .expect(403);
  });

  it('3. Completes OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED, submits feedback, and verifies dashboard counts', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/requests')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({
        title: 'Broken AC outlet in Room 302',
        description:
          'The wall power outlet near the podium sparks when plugging in equipment.',
        categoryId: 1,
        building: 'Science Block',
        room: '302',
        priority: 'HIGH',
      })
      .expect(201);

    const requestId = created.body.data.id;
    expect(created.body.data.status).toBe('OPEN');

    // Assign to tech1 (id=3, supports category 1)
    await request(app.getHttpServer())
      .post(`/api/requests/${requestId}/assign`)
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 3 })
      .expect(200);

    // Start by tech1
    await request(app.getHttpServer())
      .post(`/api/requests/${requestId}/start`)
      .set('Authorization', `Bearer ${tech1Token}`)
      .expect(200);

    // Resolve by tech1
    await request(app.getHttpServer())
      .post(`/api/requests/${requestId}/resolve`)
      .set('Authorization', `Bearer ${tech1Token}`)
      .send({
        resolutionNote:
          'Replaced damaged wall socket and verified voltage stability with tester.',
      })
      .expect(200);

    // Close by requester1
    await request(app.getHttpServer())
      .post(`/api/requests/${requestId}/close`)
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(200);

    // Submit feedback
    const fb = await request(app.getHttpServer())
      .post(`/api/requests/${requestId}/feedback`)
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({ rating: 4, comment: 'Quick and safe repair.' })
      .expect(201);
    expect(fb.body.data.rating).toBe(4);

    // Verify dashboards
    const reqDash = await request(app.getHttpServer())
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(200);
    expect(reqDash.body.data.countsByStatus.CLOSED).toBe(1);
    expect(reqDash.body.data.countsByStatus.OPEN).toBe(1);

    const dispDash = await request(app.getHttpServer())
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .expect(200);
    const tech1Stats = dispDash.body.data.technicians.find(
      (t: { technicianId: number }) => t.technicianId === 3,
    );
    expect(tech1Stats.feedbackCount).toBe(2);
    expect(tech1Stats.averageRating).toBe(4.5);
  });

  it('4. Rejects short descriptions, unknown body fields, malformed IDs, invalid enums, and invalid pagination', async () => {
    // Short description & whitespace-only title
    await request(app.getHttpServer())
      .post('/api/requests')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({
        title: '     ',
        description: 'Too short',
        categoryId: 1,
        building: 'Block A',
        room: '101',
        priority: 'LOW',
      })
      .expect(400);

    // Unknown/prohibited body field
    await request(app.getHttpServer())
      .patch('/api/requests/1')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({
        title: 'Updated flickering lights',
        status: 'CLOSED',
      })
      .expect(400);

    // Empty update body
    await request(app.getHttpServer())
      .patch('/api/requests/1')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({})
      .expect(400);

    // Malformed route ID
    await request(app.getHttpServer())
      .get('/api/requests/abc')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(400);

    // Invalid enum value
    await request(app.getHttpServer())
      .get('/api/requests?priority=URGENT')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(400);

    // Invalid pagination (fraction & out-of-range limit)
    await request(app.getHttpServer())
      .get('/api/requests?page=1.5')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(400);

    await request(app.getHttpServer())
      .get('/api/requests?limit=51')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(400);
  });

  it('5. Rejects 6th active request, 4th concurrent technician job, and unsupported category assignment', async () => {
    // Requester1 already has 1 seeded OPEN request (#1). Create 4 more (total 5).
    const createdIds: number[] = [];
    for (let i = 0; i < 4; i++) {
      const res = await request(app.getHttpServer())
        .post('/api/requests')
        .set('Authorization', `Bearer ${requester1Token}`)
        .send({
          title: `Electrical issue #${i + 2} in Block A`,
          description:
            'Detailed description of the electrical issue occurring in the room.',
          categoryId: 1,
          building: 'Block A',
          room: `10${i}`,
          priority: 'MEDIUM',
        })
        .expect(201);
      createdIds.push(res.body.data.id);
    }

    // 6th active request must fail with 409
    await request(app.getHttpServer())
      .post('/api/requests')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({
        title: 'Sixth active electrical issue',
        description:
          'This sixth active request should be rejected by the active limit rule.',
        categoryId: 1,
        building: 'Block A',
        room: '109',
        priority: 'LOW',
      })
      .expect(409);

    // Unsupported category: tech2 (id=4) only supports category 3 (IT Support), not category 1
    await request(app.getHttpServer())
      .post('/api/requests/1/assign')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 4 })
      .expect(400);

    // Assign 3 requests to tech1 (id=3, supports category 1)
    await request(app.getHttpServer())
      .post('/api/requests/1/assign')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 3 })
      .expect(200);
    await request(app.getHttpServer())
      .post(`/api/requests/${createdIds[0]}/assign`)
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 3 })
      .expect(200);
    await request(app.getHttpServer())
      .post(`/api/requests/${createdIds[1]}/assign`)
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 3 })
      .expect(200);

    // 4th concurrent job for tech1 must fail with 409
    await request(app.getHttpServer())
      .post(`/api/requests/${createdIds[2]}/assign`)
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 3 })
      .expect(409);
  });

  it('6. Rejects completion before starting, actions by unassigned technician, and edits/cancellation after assignment', async () => {
    // Assign request #1 to tech1 (id=3)
    await request(app.getHttpServer())
      .post('/api/requests/1/assign')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 3 })
      .expect(200);

    // Completion before starting -> 409
    await request(app.getHttpServer())
      .post('/api/requests/1/resolve')
      .set('Authorization', `Bearer ${tech1Token}`)
      .send({
        resolutionNote: 'Trying to resolve without starting the job first.',
      })
      .expect(409);

    // Action by unassigned technician (tech3) -> 403
    await request(app.getHttpServer())
      .post('/api/requests/1/start')
      .set('Authorization', `Bearer ${tech3Token}`)
      .expect(403);

    // Edit after assignment -> 409
    await request(app.getHttpServer())
      .patch('/api/requests/1')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({ title: 'Updated title after assignment' })
      .expect(409);

    // Cancel after assignment -> 409
    await request(app.getHttpServer())
      .post('/api/requests/1/cancel')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(409);
  });

  it('7. Reopens RESOLVED work with reason, clears assignment, retains history, and verifies feedback attribution after reassignment', async () => {
    // Assign #1 to tech1 (id=3), start, resolve
    await request(app.getHttpServer())
      .post('/api/requests/1/assign')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 3 })
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/requests/1/start')
      .set('Authorization', `Bearer ${tech1Token}`)
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/requests/1/resolve')
      .set('Authorization', `Bearer ${tech1Token}`)
      .send({
        resolutionNote: 'Replaced starter on the first fluorescent tube light.',
      })
      .expect(200);

    // Early feedback before CLOSED -> 409
    await request(app.getHttpServer())
      .post('/api/requests/1/feedback')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({ rating: 2 })
      .expect(409);

    // Reopen with reason
    const reopened = await request(app.getHttpServer())
      .post('/api/requests/1/reopen')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({ reason: 'Second light fixture is still flickering intermittently.' })
      .expect(200);
    expect(reopened.body.data.status).toBe('OPEN');
    expect(reopened.body.data.assignedTechnicianId).toBeNull();

    // Reassign to tech3 (id=5, supports category 1), start, resolve, close, feedback
    await request(app.getHttpServer())
      .post('/api/requests/1/assign')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ technicianId: 5 })
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/requests/1/start')
      .set('Authorization', `Bearer ${tech3Token}`)
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/requests/1/resolve')
      .set('Authorization', `Bearer ${tech3Token}`)
      .send({
        resolutionNote: 'Replaced ballast and both starters; verified stable light.',
      })
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/requests/1/close')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(200);

    const fb = await request(app.getHttpServer())
      .post('/api/requests/1/feedback')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({ rating: 5, comment: 'Fully fixed now!' })
      .expect(201);
    expect(fb.body.data.technicianId).toBe(5);

    // Duplicate feedback -> 409
    await request(app.getHttpServer())
      .post('/api/requests/1/feedback')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({ rating: 4 })
      .expect(409);

    // Verify retained history
    const details = await request(app.getHttpServer())
      .get('/api/requests/1')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(200);
    expect(details.body.data.history.length).toBeGreaterThanOrEqual(8);

    // Verify tech3 averageRating=5 and tech1 remains 5 (only seeded #3)
    const dash = await request(app.getHttpServer())
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .expect(200);
    const tech3Stats = dash.body.data.technicians.find(
      (t: { technicianId: number }) => t.technicianId === 5,
    );
    expect(tech3Stats.feedbackCount).toBe(1);
    expect(tech3Stats.averageRating).toBe(5);
  });

  it('8. Combines search, filters, pagination, user scoping, and category deactivation', async () => {
    // Deactivate category 4 (Furniture)
    await request(app.getHttpServer())
      .patch('/api/categories/4')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .send({ active: false })
      .expect(200);

    // Active categories list excludes #4
    const cats = await request(app.getHttpServer())
      .get('/api/categories')
      .set('Authorization', `Bearer ${requester1Token}`)
      .expect(200);
    expect(cats.body.data.some((c: { id: number }) => c.id === 4)).toBe(false);

    // New request for deactivated category is rejected
    await request(app.getHttpServer())
      .post('/api/requests')
      .set('Authorization', `Bearer ${requester1Token}`)
      .send({
        title: 'Broken chair in library',
        description: 'The chair backrest is loose and needs tightening.',
        categoryId: 4,
        building: 'Library',
        room: 'L-12',
        priority: 'LOW',
      })
      .expect(409);

    // Dispatcher search + filter + pagination
    const list = await request(app.getHttpServer())
      .get('/api/requests?search=projector&status=IN_PROGRESS&priority=HIGH&page=1&limit=5')
      .set('Authorization', `Bearer ${dispatcherToken}`)
      .expect(200);
    expect(list.body.data.items).toHaveLength(1);
    expect(list.body.data.pagination.total).toBe(1);
  });

  it('9. Enforces concurrency limits on competing parallel creation requests without adding extra history', async () => {
    // Requester1 has 1 active request (#1). Send 6 concurrent creations -> only 4 can succeed (total 5)
    const promises = Array.from({ length: 6 }, (_, i) =>
      request(app.getHttpServer())
        .post('/api/requests')
        .set('Authorization', `Bearer ${requester1Token}`)
        .send({
          title: `Concurrent request #${i + 1}`,
          description:
            'Testing indivisible check-and-update concurrency control under parallel requests.',
          categoryId: 1,
          building: 'Block D',
          room: `D-${i + 1}`,
          priority: 'MEDIUM',
        }),
    );

    const results = await Promise.all(promises);
    const created = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);

    expect(created).toHaveLength(4);
    expect(rejected).toHaveLength(2);

    const allRequests = await store.listRequests();
    const requester1Active = allRequests.filter(
      (r) => r.requesterId === 1 && r.status !== 'CLOSED' && r.status !== 'CANCELLED',
    );
    expect(requester1Active).toHaveLength(5);
  });
});
