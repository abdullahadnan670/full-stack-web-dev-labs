import { Priority } from '../common/enums/priority.enum';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';

export interface UserRecord {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
  supportedCategoryIds: number[];
  createdAt: Date;
}

export interface CategoryRecord {
  id: number;
  name: string;
  description: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceRequestRecord {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  building: string;
  room: string;
  priority: Priority;
  status: RequestStatus;
  requesterId: number;
  assignedTechnicianId: number | null;
  assignedAt: Date | null;
  resolutionNote: string | null;
  resolvedByTechnicianId: number | null;
  resolvedAt: Date | null;
  closedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StatusHistoryRecord {
  id: number;
  requestId: number;
  oldStatus: RequestStatus | null;
  newStatus: RequestStatus;
  actorId: number;
  timestamp: Date;
  note: string | null;
}

export interface FeedbackRecord {
  id: number;
  requestId: number;
  requesterId: number;
  technicianId: number;
  rating: number;
  comment: string | null;
  createdAt: Date;
}

export interface FixFlowStore {
  withLock<T>(key: string, fn: () => Promise<T>): Promise<T>;
  reset(withSeed?: boolean): Promise<void> | void;

  // Users
  findUserByEmail(normalizedEmail: string): Promise<UserRecord | undefined>;
  findUserById(id: number): Promise<UserRecord | undefined>;
  listUsers(): Promise<UserRecord[]>;
  createUser(
    data: Omit<UserRecord, 'id' | 'createdAt'>,
  ): Promise<UserRecord>;

  // Categories
  findCategoryById(id: number): Promise<CategoryRecord | undefined>;
  findCategoryByName(normalizedName: string): Promise<CategoryRecord | undefined>;
  listCategories(activeOnly?: boolean): Promise<CategoryRecord[]>;
  createCategory(
    data: Omit<CategoryRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<CategoryRecord>;
  updateCategory(
    id: number,
    patch: Partial<Pick<CategoryRecord, 'name' | 'description' | 'active'>>,
  ): Promise<CategoryRecord | undefined>;

  // Service Requests
  findRequestById(id: number): Promise<ServiceRequestRecord | undefined>;
  listRequests(): Promise<ServiceRequestRecord[]>;
  createRequest(
    data: Omit<ServiceRequestRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ServiceRequestRecord>;
  updateRequest(
    id: number,
    patch: Partial<Omit<ServiceRequestRecord, 'id' | 'createdAt'>>,
  ): Promise<ServiceRequestRecord | undefined>;

  // Status History
  appendHistory(
    data: Omit<StatusHistoryRecord, 'id'>,
  ): Promise<StatusHistoryRecord>;
  listHistoryByRequestId(requestId: number): Promise<StatusHistoryRecord[]>;

  // Feedback
  findFeedbackByRequestId(requestId: number): Promise<FeedbackRecord | undefined>;
  listFeedback(): Promise<FeedbackRecord[]>;
  createFeedback(
    data: Omit<FeedbackRecord, 'id' | 'createdAt'>,
  ): Promise<FeedbackRecord>;
}
