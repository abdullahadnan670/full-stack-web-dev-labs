import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Priority } from '../common/enums/priority.enum';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';
import {
  CategoryRecord,
  FeedbackRecord,
  FixFlowStore,
  ServiceRequestRecord,
  StatusHistoryRecord,
  UserRecord,
} from './storage.types';

@Injectable()
export class InMemoryFixFlowStore implements FixFlowStore {
  private users: UserRecord[] = [];
  private categories: CategoryRecord[] = [];
  private requests: ServiceRequestRecord[] = [];
  private history: StatusHistoryRecord[] = [];
  private feedback: FeedbackRecord[] = [];

  private nextUserId = 1;
  private nextCategoryId = 1;
  private nextRequestId = 1;
  private nextHistoryId = 1;
  private nextFeedbackId = 1;

  private readonly locks = new Map<string, Promise<void>>();

  constructor() {
    this.seed();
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

  reset(withSeed = true): void {
    this.users = [];
    this.categories = [];
    this.requests = [];
    this.history = [];
    this.feedback = [];

    this.nextUserId = 1;
    this.nextCategoryId = 1;
    this.nextRequestId = 1;
    this.nextHistoryId = 1;
    this.nextFeedbackId = 1;

    if (withSeed) {
      this.seed();
    }
  }

  private seed(): void {
    const passwordHash = bcrypt.hashSync('FixFlow123', 8);
    const baseTime = new Date('2026-11-01T09:00:00.000Z');

    // Seed Categories (4 required)
    const seededCategories: Array<
      Omit<CategoryRecord, 'id' | 'createdAt' | 'updatedAt'>
    > = [
      {
        name: 'Electrical',
        description:
          'Power outlets, lighting fixtures, circuit breakers, and wiring issues',
        active: true,
      },
      {
        name: 'Plumbing',
        description:
          'Water leaks, clogged drains, restroom fixtures, and pipe repairs',
        active: true,
      },
      {
        name: 'IT Support',
        description:
          'Classroom projectors, campus Wi-Fi, lab computers, and AV systems',
        active: true,
      },
      {
        name: 'Furniture',
        description:
          'Desks, chairs, whiteboards, doors, and classroom fixtures',
        active: true,
      },
    ];

    for (const cat of seededCategories) {
      this.categories.push({
        id: this.nextCategoryId++,
        ...cat,
        createdAt: new Date(baseTime),
        updatedAt: new Date(baseTime),
      });
    }

    // Seed Users: 2 requesters, 3 technicians, 1 dispatcher
    const seededUsers: Array<Omit<UserRecord, 'id' | 'createdAt'>> = [
      {
        fullName: 'Amina Khan',
        email: 'requester1@fixflow.edu',
        passwordHash,
        role: Role.REQUESTER,
        supportedCategoryIds: [],
      },
      {
        fullName: 'Bilal Ahmed',
        email: 'requester2@fixflow.edu',
        passwordHash,
        role: Role.REQUESTER,
        supportedCategoryIds: [],
      },
      {
        fullName: 'Usman Tariq',
        email: 'tech1@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [1, 2],
      },
      {
        fullName: 'Sara Malik',
        email: 'tech2@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [3],
      },
      {
        fullName: 'Hamza Raza',
        email: 'tech3@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [1, 3, 4],
      },
      {
        fullName: 'Zainab Siddiqui',
        email: 'dispatcher@fixflow.edu',
        passwordHash,
        role: Role.DISPATCHER,
        supportedCategoryIds: [],
      },
    ];

    for (const user of seededUsers) {
      this.users.push({
        id: this.nextUserId++,
        ...user,
        createdAt: new Date(baseTime),
      });
    }

    // Seed Representative Requests
    const t1 = new Date('2026-11-10T10:00:00.000Z');
    const t2 = new Date('2026-11-11T11:00:00.000Z');
    const t3 = new Date('2026-11-12T12:00:00.000Z');

    // Request 1: OPEN (requester1, Electrical)
    this.requests.push({
      id: this.nextRequestId++,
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
    });
    this.history.push({
      id: this.nextHistoryId++,
      requestId: 1,
      oldStatus: null,
      newStatus: RequestStatus.OPEN,
      actorId: 1,
      timestamp: t1,
      note: 'Request created',
    });

    // Request 2: IN_PROGRESS (requester2, IT Support, assigned to tech2 id=4)
    this.requests.push({
      id: this.nextRequestId++,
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
    });
    this.history.push(
      {
        id: this.nextHistoryId++,
        requestId: 2,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 2,
        timestamp: t2,
        note: 'Request created',
      },
      {
        id: this.nextHistoryId++,
        requestId: 2,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: 6,
        timestamp: new Date('2026-11-11T11:30:00.000Z'),
        note: 'Assigned to technician #4',
      },
      {
        id: this.nextHistoryId++,
        requestId: 2,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: 4,
        timestamp: new Date('2026-11-11T12:00:00.000Z'),
        note: null,
      },
    );

    // Request 3: CLOSED with feedback (requester2, Plumbing, resolved by tech1 id=3)
    this.requests.push({
      id: this.nextRequestId++,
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
    });
    this.history.push(
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 2,
        timestamp: t3,
        note: 'Request created',
      },
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: 6,
        timestamp: new Date('2026-11-12T12:15:00.000Z'),
        note: 'Assigned to technician #3',
      },
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: 3,
        timestamp: new Date('2026-11-12T12:30:00.000Z'),
        note: null,
      },
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: RequestStatus.IN_PROGRESS,
        newStatus: RequestStatus.RESOLVED,
        actorId: 3,
        timestamp: new Date('2026-11-12T14:00:00.000Z'),
        note: 'Replaced worn P-trap washer and tightened compression nut; tested for leaks.',
      },
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: RequestStatus.RESOLVED,
        newStatus: RequestStatus.CLOSED,
        actorId: 2,
        timestamp: new Date('2026-11-12T15:00:00.000Z'),
        note: 'Requester confirmed completion',
      },
    );
    this.feedback.push({
      id: this.nextFeedbackId++,
      requestId: 3,
      requesterId: 2,
      technicianId: 3,
      rating: 5,
      comment: 'Fixed promptly and cleanly.',
      createdAt: new Date('2026-11-12T15:10:00.000Z'),
    });
  }

  async findUserByEmail(normalizedEmail: string): Promise<UserRecord | undefined> {
    const found = this.users.find((u) => u.email === normalizedEmail);
    return found ? { ...found, supportedCategoryIds: [...found.supportedCategoryIds] } : undefined;
  }

  async findUserById(id: number): Promise<UserRecord | undefined> {
    const found = this.users.find((u) => u.id === id);
    return found ? { ...found, supportedCategoryIds: [...found.supportedCategoryIds] } : undefined;
  }

  async listUsers(): Promise<UserRecord[]> {
    return this.users.map((u) => ({
      ...u,
      supportedCategoryIds: [...u.supportedCategoryIds],
    }));
  }

  async createUser(
    data: Omit<UserRecord, 'id' | 'createdAt'>,
  ): Promise<UserRecord> {
    const record: UserRecord = {
      id: this.nextUserId++,
      ...data,
      supportedCategoryIds: [...data.supportedCategoryIds],
      createdAt: new Date(),
    };
    this.users.push(record);
    return { ...record, supportedCategoryIds: [...record.supportedCategoryIds] };
  }

  async findCategoryById(id: number): Promise<CategoryRecord | undefined> {
    const found = this.categories.find((c) => c.id === id);
    return found ? { ...found } : undefined;
  }

  async findCategoryByName(
    normalizedName: string,
  ): Promise<CategoryRecord | undefined> {
    const found = this.categories.find(
      (c) => c.name.trim().toLowerCase() === normalizedName,
    );
    return found ? { ...found } : undefined;
  }

  async listCategories(activeOnly = false): Promise<CategoryRecord[]> {
    return this.categories
      .filter((c) => (!activeOnly ? true : c.active))
      .map((c) => ({ ...c }));
  }

  async createCategory(
    data: Omit<CategoryRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<CategoryRecord> {
    const now = new Date();
    const record: CategoryRecord = {
      id: this.nextCategoryId++,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    this.categories.push(record);
    return { ...record };
  }

  async updateCategory(
    id: number,
    patch: Partial<Pick<CategoryRecord, 'name' | 'description' | 'active'>>,
  ): Promise<CategoryRecord | undefined> {
    const idx = this.categories.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    const updated: CategoryRecord = {
      ...this.categories[idx],
      ...patch,
      updatedAt: new Date(),
    };
    this.categories[idx] = updated;
    return { ...updated };
  }

  async findRequestById(id: number): Promise<ServiceRequestRecord | undefined> {
    const found = this.requests.find((r) => r.id === id);
    return found ? { ...found } : undefined;
  }

  async listRequests(): Promise<ServiceRequestRecord[]> {
    return this.requests.map((r) => ({ ...r }));
  }

  async createRequest(
    data: Omit<ServiceRequestRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ServiceRequestRecord> {
    const now = new Date();
    const record: ServiceRequestRecord = {
      id: this.nextRequestId++,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    this.requests.push(record);
    return { ...record };
  }

  async updateRequest(
    id: number,
    patch: Partial<Omit<ServiceRequestRecord, 'id' | 'createdAt'>>,
  ): Promise<ServiceRequestRecord | undefined> {
    const idx = this.requests.findIndex((r) => r.id === id);
    if (idx === -1) return undefined;
    const updated: ServiceRequestRecord = {
      ...this.requests[idx],
      ...patch,
      updatedAt: new Date(),
    };
    this.requests[idx] = updated;
    return { ...updated };
  }

  async appendHistory(
    data: Omit<StatusHistoryRecord, 'id'>,
  ): Promise<StatusHistoryRecord> {
    const record: StatusHistoryRecord = {
      id: this.nextHistoryId++,
      ...data,
    };
    this.history.push(record);
    return { ...record };
  }

  async listHistoryByRequestId(requestId: number): Promise<StatusHistoryRecord[]> {
    return this.history
      .filter((h) => h.requestId === requestId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime() || a.id - b.id)
      .map((h) => ({ ...h }));
  }

  async findFeedbackByRequestId(
    requestId: number,
  ): Promise<FeedbackRecord | undefined> {
    const found = this.feedback.find((f) => f.requestId === requestId);
    return found ? { ...found } : undefined;
  }

  async listFeedback(): Promise<FeedbackRecord[]> {
    return this.feedback.map((f) => ({ ...f }));
  }

  async createFeedback(
    data: Omit<FeedbackRecord, 'id' | 'createdAt'>,
  ): Promise<FeedbackRecord> {
    const record: FeedbackRecord = {
      id: this.nextFeedbackId++,
      ...data,
      createdAt: new Date(),
    };
    this.feedback.push(record);
    return { ...record };
  }
}
