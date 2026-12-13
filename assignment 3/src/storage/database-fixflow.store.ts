import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { Priority } from '../common/enums/priority.enum';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';
import { CategoryEntity } from './entities/category.entity';
import { FeedbackEntity } from './entities/feedback.entity';
import { ServiceRequestEntity } from './entities/service-request.entity';
import { StatusHistoryEntity } from './entities/status-history.entity';
import { UserEntity } from './entities/user.entity';
import {
  CategoryRecord,
  FeedbackRecord,
  FixFlowStore,
  ServiceRequestRecord,
  StatusHistoryRecord,
  UserRecord,
} from './storage.types';

@Injectable()
export class DatabaseFixFlowStore implements FixFlowStore, OnModuleInit {
  private readonly locks = new Map<string, Promise<void>>();

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(CategoryEntity)
    private readonly categoryRepo: Repository<CategoryEntity>,
    @InjectRepository(ServiceRequestEntity)
    private readonly requestRepo: Repository<ServiceRequestEntity>,
    @InjectRepository(StatusHistoryEntity)
    private readonly historyRepo: Repository<StatusHistoryEntity>,
    @InjectRepository(FeedbackEntity)
    private readonly feedbackRepo: Repository<FeedbackEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.userRepo.count();
    if (count === 0) {
      await this.seed();
    }
  }

  async withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const previous = this.locks.get(key) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>((resolve) => {
      release = resolve;
    });
    const tail = previous.then(() => current);
    this.locks.set(key, tail);

    await previous;
    try {
      return await fn();
    } finally {
      release();
      if (this.locks.get(key) === tail) {
        this.locks.delete(key);
      }
    }
  }

  async reset(withSeed = true): Promise<void> {
    await this.dataSource.query(
      'TRUNCATE TABLE feedback, status_history, service_requests, categories, users RESTART IDENTITY CASCADE',
    );

    if (withSeed) {
      await this.seed();
    }
  }

  private async seed(): Promise<void> {
    const passwordHash = bcrypt.hashSync('FixFlow123', 8);
    const baseTime = new Date('2026-11-01T09:00:00.000Z');

    // Seed 4 Categories
    await this.categoryRepo.save([
      this.categoryRepo.create({
        name: 'Electrical',
        description:
          'Power outlets, lighting fixtures, circuit breakers, and wiring issues',
        active: true,
        createdAt: baseTime,
        updatedAt: baseTime,
      }),
      this.categoryRepo.create({
        name: 'Plumbing',
        description:
          'Water leaks, clogged drains, restroom fixtures, and pipe repairs',
        active: true,
        createdAt: baseTime,
        updatedAt: baseTime,
      }),
      this.categoryRepo.create({
        name: 'IT Support',
        description:
          'Classroom projectors, campus Wi-Fi, lab computers, and AV systems',
        active: true,
        createdAt: baseTime,
        updatedAt: baseTime,
      }),
      this.categoryRepo.create({
        name: 'Furniture',
        description:
          'Desks, chairs, whiteboards, doors, and classroom fixtures',
        active: true,
        createdAt: baseTime,
        updatedAt: baseTime,
      }),
    ]);

    // Seed 6 Users: 2 requesters, 3 technicians, 1 dispatcher
    await this.userRepo.save([
      this.userRepo.create({
        fullName: 'Amina Khan',
        email: 'requester1@fixflow.edu',
        passwordHash,
        role: Role.REQUESTER,
        supportedCategoryIds: [],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Bilal Ahmed',
        email: 'requester2@fixflow.edu',
        passwordHash,
        role: Role.REQUESTER,
        supportedCategoryIds: [],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Usman Tariq',
        email: 'tech1@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [1, 2],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Sara Malik',
        email: 'tech2@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [3],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Hamza Raza',
        email: 'tech3@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [1, 3, 4],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Zainab Siddiqui',
        email: 'dispatcher@fixflow.edu',
        passwordHash,
        role: Role.DISPATCHER,
        supportedCategoryIds: [],
        createdAt: baseTime,
      }),
    ]);

    // Seed 3 Representative Requests
    const t1 = new Date('2026-11-10T10:00:00.000Z');
    const t2 = new Date('2026-11-11T11:00:00.000Z');
    const t3 = new Date('2026-11-12T12:00:00.000Z');

    await this.requestRepo.save([
      this.requestRepo.create({
        title: 'Flickering ceiling lights in Lab 204',
        description:
          'Two fluorescent tube lights near the whiteboard flicker continuously during lectures.',
        categoryId: 1,
        building: 'Academic Block A',
        room: '204',
        priority: Priority.MEDIUM,
        status: RequestStatus.OPEN,
        requesterId: 1,
        assignedTechnicianId: null,
        assignedAt: null,
        resolutionNote: null,
        resolvedByTechnicianId: null,
        resolvedAt: null,
        closedAt: null,
        createdAt: t1,
        updatedAt: t1,
      }),
      this.requestRepo.create({
        title: 'Projector HDMI port not detecting laptop',
        description:
          'The ceiling projector in Auditorium 1 shows No Signal when connected via the podium HDMI cable.',
        categoryId: 3,
        building: 'Main Auditorium',
        room: 'AUD-1',
        priority: Priority.HIGH,
        status: RequestStatus.IN_PROGRESS,
        requesterId: 2,
        assignedTechnicianId: 4,
        assignedAt: new Date('2026-11-11T11:30:00.000Z'),
        resolutionNote: null,
        resolvedByTechnicianId: null,
        resolvedAt: null,
        closedAt: null,
        createdAt: t2,
        updatedAt: new Date('2026-11-11T12:00:00.000Z'),
      }),
      this.requestRepo.create({
        title: 'Leaking sink pipe in ground floor washroom',
        description:
          'Water is dripping steadily from the P-trap under the second sink in the ground floor washroom.',
        categoryId: 2,
        building: 'Engineering Block B',
        room: 'G-05',
        priority: Priority.HIGH,
        status: RequestStatus.CLOSED,
        requesterId: 2,
        assignedTechnicianId: 3,
        assignedAt: new Date('2026-11-12T12:15:00.000Z'),
        resolutionNote:
          'Replaced worn P-trap washer and tightened compression nut; tested for leaks.',
        resolvedByTechnicianId: 3,
        resolvedAt: new Date('2026-11-12T14:00:00.000Z'),
        closedAt: new Date('2026-11-12T15:00:00.000Z'),
        createdAt: t3,
        updatedAt: new Date('2026-11-12T15:00:00.000Z'),
      }),
    ]);

    await this.historyRepo.save([
      this.historyRepo.create({
        requestId: 1,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 1,
        timestamp: t1,
        note: 'Request created',
      }),
      this.historyRepo.create({
        requestId: 2,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 2,
        timestamp: t2,
        note: 'Request created',
      }),
      this.historyRepo.create({
        requestId: 2,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: 6,
        timestamp: new Date('2026-11-11T11:30:00.000Z'),
        note: 'Assigned to technician #4',
      }),
      this.historyRepo.create({
        requestId: 2,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: 4,
        timestamp: new Date('2026-11-11T12:00:00.000Z'),
        note: null,
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 2,
        timestamp: t3,
        note: 'Request created',
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: 6,
        timestamp: new Date('2026-11-12T12:15:00.000Z'),
        note: 'Assigned to technician #3',
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: 3,
        timestamp: new Date('2026-11-12T12:30:00.000Z'),
        note: null,
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: RequestStatus.IN_PROGRESS,
        newStatus: RequestStatus.RESOLVED,
        actorId: 3,
        timestamp: new Date('2026-11-12T14:00:00.000Z'),
        note: 'Replaced worn P-trap washer and tightened compression nut; tested for leaks.',
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: RequestStatus.RESOLVED,
        newStatus: RequestStatus.CLOSED,
        actorId: 2,
        timestamp: new Date('2026-11-12T15:00:00.000Z'),
        note: 'Requester confirmed completion',
      }),
    ]);

    await this.feedbackRepo.save(
      this.feedbackRepo.create({
        requestId: 3,
        requesterId: 2,
        technicianId: 3,
        rating: 5,
        comment: 'Fixed promptly and cleanly.',
        createdAt: new Date('2026-11-12T15:10:00.000Z'),
      }),
    );
  }

  // Users
  async findUserByEmail(normalizedEmail: string): Promise<UserRecord | undefined> {
    const found = await this.userRepo.findOne({ where: { email: normalizedEmail } });
    return found ?? undefined;
  }

  async findUserById(id: number): Promise<UserRecord | undefined> {
    const found = await this.userRepo.findOne({ where: { id } });
    return found ?? undefined;
  }

  async listUsers(): Promise<UserRecord[]> {
    return this.userRepo.find({ order: { id: 'ASC' } });
  }

  async createUser(
    data: Omit<UserRecord, 'id' | 'createdAt'>,
  ): Promise<UserRecord> {
    const entity = this.userRepo.create(data);
    return this.userRepo.save(entity);
  }

  // Categories
  async findCategoryById(id: number): Promise<CategoryRecord | undefined> {
    const found = await this.categoryRepo.findOne({ where: { id } });
    return found ?? undefined;
  }

  async findCategoryByName(
    normalizedName: string,
  ): Promise<CategoryRecord | undefined> {
    const all = await this.categoryRepo.find();
    return all.find((c) => c.name.trim().toLowerCase() === normalizedName);
  }

  async listCategories(activeOnly = false): Promise<CategoryRecord[]> {
    if (activeOnly) {
      return this.categoryRepo.find({
        where: { active: true },
        order: { id: 'ASC' },
      });
    }
    return this.categoryRepo.find({ order: { id: 'ASC' } });
  }

  async createCategory(
    data: Omit<CategoryRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<CategoryRecord> {
    const entity = this.categoryRepo.create(data);
    return this.categoryRepo.save(entity);
  }

  async updateCategory(
    id: number,
    patch: Partial<Pick<CategoryRecord, 'name' | 'description' | 'active'>>,
  ): Promise<CategoryRecord | undefined> {
    const existing = await this.categoryRepo.findOne({ where: { id } });
    if (!existing) return undefined;
    Object.assign(existing, patch);
    return this.categoryRepo.save(existing);
  }

  // Service Requests
  async findRequestById(id: number): Promise<ServiceRequestRecord | undefined> {
    const found = await this.requestRepo.findOne({ where: { id } });
    return found ?? undefined;
  }

  async listRequests(): Promise<ServiceRequestRecord[]> {
    return this.requestRepo.find();
  }

  async createRequest(
    data: Omit<ServiceRequestRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ServiceRequestRecord> {
    const entity = this.requestRepo.create(data);
    return this.requestRepo.save(entity);
  }

  async updateRequest(
    id: number,
    patch: Partial<Omit<ServiceRequestRecord, 'id' | 'createdAt'>>,
  ): Promise<ServiceRequestRecord | undefined> {
    const existing = await this.requestRepo.findOne({ where: { id } });
    if (!existing) return undefined;
    Object.assign(existing, patch);
    return this.requestRepo.save(existing);
  }

  // Status History
  async appendHistory(
    data: Omit<StatusHistoryRecord, 'id'>,
  ): Promise<StatusHistoryRecord> {
    const entity = this.historyRepo.create(data);
    return this.historyRepo.save(entity);
  }

  async listHistoryByRequestId(requestId: number): Promise<StatusHistoryRecord[]> {
    return this.historyRepo.find({
      where: { requestId },
      order: { timestamp: 'ASC', id: 'ASC' },
    });
  }

  // Feedback
  async findFeedbackByRequestId(
    requestId: number,
  ): Promise<FeedbackRecord | undefined> {
    const found = await this.feedbackRepo.findOne({ where: { requestId } });
    return found ?? undefined;
  }

  async listFeedback(): Promise<FeedbackRecord[]> {
    return this.feedbackRepo.find();
  }

  async createFeedback(
    data: Omit<FeedbackRecord, 'id' | 'createdAt'>,
  ): Promise<FeedbackRecord> {
    const entity = this.feedbackRepo.create(data);
    return this.feedbackRepo.save(entity);
  }
}
