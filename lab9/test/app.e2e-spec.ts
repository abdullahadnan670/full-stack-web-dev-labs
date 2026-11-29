import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/main';

describe('TechVault Lab 9 Request Flow (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /products runs Middleware + Interceptor and returns wrapped products', async () => {
    const res = await request(app.getHttpServer()).get('/products').expect(200);
    expect(res.headers['x-request-id']).toBeDefined();
    expect(res.body.success).toBe(true);
    expect(res.body.requestId).toBe(res.headers['x-request-id']);
    expect(res.body.data).toHaveLength(4);
  });

  it('GET /products/abc triggers ParseIntPipe + HttpExceptionFilter (400)', async () => {
    const res = await request(app.getHttpServer())
      .get('/products/abc')
      .expect(400);
    expect(res.headers['x-request-id']).toBeDefined();
    expect(res.body.success).toBe(false);
    expect(res.body.statusCode).toBe(400);
  });

  it('POST /orders without token triggers AuthGuard + HttpExceptionFilter (401)', async () => {
    const res = await request(app.getHttpServer())
      .post('/orders')
      .send({})
      .expect(401);
    expect(res.body.success).toBe(false);
    expect(res.body.statusCode).toBe(401);
  });

  it('POST /auth/signup -> POST /auth/login -> POST /orders succeeds through full NestJS request flow', async () => {
    await request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        fullName: 'Lab9 Student',
        email: 'student@lab9.edu',
        password: 'password123',
      })
      .expect(201);

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'student@lab9.edu',
        password: 'password123',
      })
      .expect(200);

    const token = loginRes.body.data.accessToken;
    expect(token).toBeTruthy();

    // Invalid order body -> ValidationPipe + HttpExceptionFilter (400)
    await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: 'A' })
      .expect(400);

    // Valid order -> 201 wrapped by ResponseTransformInterceptor
    const orderRes = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'Lab9',
        lastName: 'Student',
        email: 'student@lab9.edu',
        shippingAddress: '123 Campus Road',
        paymentMethod: 'Card',
        items: [{ id: 1, name: 'Wireless Headphones', price: 199.99, qty: 1 }],
        total: 199.99,
      })
      .expect(201);

    expect(orderRes.body.success).toBe(true);
    expect(orderRes.body.data.order.id).toBe(1);
  });
});
