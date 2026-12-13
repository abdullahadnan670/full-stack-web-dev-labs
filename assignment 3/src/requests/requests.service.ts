import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';
import { FIXFLOW_STORE } from '../storage/storage.tokens';
import { FixFlowStore, ServiceRequestRecord } from '../storage/storage.types';
import { AssignRequestDto } from './dto/assign-request.dto';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { CreateRequestDto } from './dto/create-request.dto';
import { ListRequestsQueryDto } from './dto/list-requests-query.dto';
import { ReopenRequestDto } from './dto/reopen-request.dto';
import { ResolveRequestDto } from './dto/resolve-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';

const MAX_ACTIVE_REQUESTS_PER_REQUESTER = 5;
const MAX_CONCURRENT_JOBS_PER_TECHNICIAN = 3;
const REQUEST_MUTATION_LOCK = 'requests-mutation';

@Injectable()
export class RequestsService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  private isActiveRequest(status: RequestStatus): boolean {
    return (
      status !== RequestStatus.CLOSED && status !== RequestStatus.CANCELLED
    );
  }

  private async ensureActiveCategory(categoryId: number): Promise<void> {
    const category = await this.store.findCategoryById(categoryId);
    if (!category) {
      throw new NotFoundException(`Category #${categoryId} not found`);
    }
    if (!category.active) {
      throw new ConflictException(`Category #${categoryId} is inactive`);
    }
  }

  async create(dto: CreateRequestDto, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      await this.ensureActiveCategory(dto.categoryId);

      const allRequests = await this.store.listRequests();
      const activeCount = allRequests.filter(
        (r) => r.requesterId === actor.id && this.isActiveRequest(r.status),
      ).length;

      if (activeCount >= MAX_ACTIVE_REQUESTS_PER_REQUESTER) {
        throw new ConflictException(
          `Requester already has the maximum of ${MAX_ACTIVE_REQUESTS_PER_REQUESTER} active requests`,
        );
      }

      const created = await this.store.createRequest({
        title: dto.title,
        description: dto.description,
        categoryId: dto.categoryId,
        building: dto.building,
        room: dto.room,
        priority: dto.priority,
        status: RequestStatus.OPEN,
        requesterId: actor.id,
        assignedTechnicianId: null,
        assignedAt: null,
        resolutionNote: null,
        resolvedByTechnicianId: null,
        resolvedAt: null,
        closedAt: null,
      });

      await this.store.appendHistory({
        requestId: created.id,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: actor.id,
        timestamp: created.createdAt,
        note: 'Request created',
      });

      return created;
    });
  }

  async list(query: ListRequestsQueryDto, actor: AuthenticatedUser) {
    const allRequests = await this.store.listRequests();

    let scoped: ServiceRequestRecord[];
    if (actor.role === Role.REQUESTER) {
      scoped = allRequests.filter((r) => r.requesterId === actor.id);
    } else if (actor.role === Role.TECHNICIAN) {
      scoped = allRequests.filter((r) => r.assignedTechnicianId === actor.id);
    } else {
      scoped = allRequests;
    }

    const searchTerm = query.search?.trim().toLowerCase();
    const filtered = scoped.filter((r) => {
      if (searchTerm && !r.title.toLowerCase().includes(searchTerm)) {
        return false;
      }
      if (query.categoryId !== undefined && r.categoryId !== query.categoryId) {
        return false;
      }
      if (query.status !== undefined && r.status !== query.status) {
        return false;
      }
      if (query.priority !== undefined && r.priority !== query.priority) {
        return false;
      }
      return true;
    });

    filtered.sort(
      (a, b) =>
        b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id,
    );

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const total = filtered.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async getDetails(id: number, actor: AuthenticatedUser) {
    const request = await this.store.findRequestById(id);
    if (!request) {
      throw new NotFoundException(`Request #${id} not found`);
    }

    if (actor.role === Role.REQUESTER && request.requesterId !== actor.id) {
      throw new ForbiddenException('You can only view your own requests');
    }
    if (
      actor.role === Role.TECHNICIAN &&
      request.assignedTechnicianId !== actor.id
    ) {
      throw new ForbiddenException('You can only view requests assigned to you');
    }

    const [history, feedback, technician] = await Promise.all([
      this.store.listHistoryByRequestId(id),
      this.store.findFeedbackByRequestId(id),
      request.assignedTechnicianId
        ? this.store.findUserById(request.assignedTechnicianId)
        : Promise.resolve(undefined),
    ]);

    return {
      request,
      assignment: request.assignedTechnicianId
        ? {
            technicianId: request.assignedTechnicianId,
            technicianName: technician?.fullName ?? null,
            assignedAt: request.assignedAt,
          }
        : null,
      history,
      feedback: feedback ?? null,
    };
  }

  async update(id: number, dto: UpdateRequestDto, actor: AuthenticatedUser) {
    if (
      dto.title === undefined &&
      dto.description === undefined &&
      dto.categoryId === undefined &&
      dto.building === undefined &&
      dto.room === undefined &&
      dto.priority === undefined
    ) {
      throw new BadRequestException('Update body must not be empty');
    }

    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException('You can only edit your own requests');
      }

      if (request.status !== RequestStatus.OPEN) {
        throw new ConflictException(
          `Only OPEN requests can be edited (current status: ${request.status})`,
        );
      }

      if (dto.categoryId !== undefined) {
        await this.ensureActiveCategory(dto.categoryId);
      }

      const updated = await this.store.updateRequest(id, {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.building !== undefined ? { building: dto.building } : {}),
        ...(dto.room !== undefined ? { room: dto.room } : {}),
        ...(dto.priority !== undefined ? { priority: dto.priority } : {}),
      });

      return updated!;
    });
  }

  async cancel(id: number, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException('You can only cancel your own requests');
      }

      if (request.status !== RequestStatus.OPEN) {
        throw new ConflictException(
          `Only OPEN requests can be cancelled (current status: ${request.status})`,
        );
      }

      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.CANCELLED,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.CANCELLED,
        actorId: actor.id,
        timestamp: new Date(),
        note: 'Cancelled by requester',
      });

      return updated!;
    });
  }

  async assign(id: number, dto: AssignRequestDto, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.status !== RequestStatus.OPEN) {
        throw new ConflictException(
          `Only OPEN requests can be assigned (current status: ${request.status})`,
        );
      }

      const technician = await this.store.findUserById(dto.technicianId);
      if (!technician) {
        throw new NotFoundException(
          `Technician #${dto.technicianId} not found`,
        );
      }

      if (technician.role !== Role.TECHNICIAN) {
        throw new BadRequestException(
          `User #${dto.technicianId} is not a technician`,
        );
      }

      if (!technician.supportedCategoryIds.includes(request.categoryId)) {
        throw new BadRequestException(
          `Technician #${dto.technicianId} does not support category #${request.categoryId}`,
        );
      }

      const allRequests = await this.store.listRequests();
      const technicianWorkload = allRequests.filter(
        (r) =>
          r.assignedTechnicianId === technician.id &&
          (r.status === RequestStatus.ASSIGNED ||
            r.status === RequestStatus.IN_PROGRESS),
      ).length;

      if (technicianWorkload >= MAX_CONCURRENT_JOBS_PER_TECHNICIAN) {
        throw new ConflictException(
          `Technician #${technician.id} already has ${MAX_CONCURRENT_JOBS_PER_TECHNICIAN} active jobs`,
        );
      }

      const now = new Date();
      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.ASSIGNED,
        assignedTechnicianId: technician.id,
        assignedAt: now,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: actor.id,
        timestamp: now,
        note: `Assigned to technician #${technician.id}`,
      });

      return updated!;
    });
  }

  async start(id: number, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.assignedTechnicianId !== actor.id) {
        throw new ForbiddenException(
          'Only the assigned technician can start this request',
        );
      }

      if (request.status !== RequestStatus.ASSIGNED) {
        throw new ConflictException(
          `Only ASSIGNED requests can be started (current status: ${request.status})`,
        );
      }

      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.IN_PROGRESS,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: actor.id,
        timestamp: new Date(),
        note: null,
      });

      return updated!;
    });
  }

  async resolve(id: number, dto: ResolveRequestDto, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.assignedTechnicianId !== actor.id) {
        throw new ForbiddenException(
          'Only the assigned technician can resolve this request',
        );
      }

      if (request.status !== RequestStatus.IN_PROGRESS) {
        throw new ConflictException(
          `Only IN_PROGRESS requests can be resolved (current status: ${request.status})`,
        );
      }

      const now = new Date();
      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.RESOLVED,
        resolutionNote: dto.resolutionNote,
        resolvedByTechnicianId: actor.id,
        resolvedAt: now,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.IN_PROGRESS,
        newStatus: RequestStatus.RESOLVED,
        actorId: actor.id,
        timestamp: now,
        note: dto.resolutionNote,
      });

      return updated!;
    });
  }

  async close(id: number, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException(
          'Only the owning requester can close this request',
        );
      }

      if (request.status !== RequestStatus.RESOLVED) {
        throw new ConflictException(
          `Only RESOLVED requests can be closed (current status: ${request.status})`,
        );
      }

      const now = new Date();
      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.CLOSED,
        closedAt: now,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.RESOLVED,
        newStatus: RequestStatus.CLOSED,
        actorId: actor.id,
        timestamp: now,
        note: 'Requester confirmed completion',
      });

      return updated!;
    });
  }

  async reopen(id: number, dto: ReopenRequestDto, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException(
          'Only the owning requester can reopen this request',
        );
      }

      if (request.status !== RequestStatus.RESOLVED) {
        throw new ConflictException(
          `Only RESOLVED requests can be reopened (current status: ${request.status})`,
        );
      }

      const allRequests = await this.store.listRequests();
      const otherActiveCount = allRequests.filter(
        (r) =>
          r.id !== id &&
          r.requesterId === actor.id &&
          this.isActiveRequest(r.status),
      ).length;

      if (otherActiveCount >= MAX_ACTIVE_REQUESTS_PER_REQUESTER) {
        throw new ConflictException(
          `Cannot reopen: requester already has ${MAX_ACTIVE_REQUESTS_PER_REQUESTER} other active requests`,
        );
      }

      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.OPEN,
        assignedTechnicianId: null,
        assignedAt: null,
        resolutionNote: null,
        resolvedByTechnicianId: null,
        resolvedAt: null,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.RESOLVED,
        newStatus: RequestStatus.OPEN,
        actorId: actor.id,
        timestamp: new Date(),
        note: dto.reason,
      });

      return updated!;
    });
  }

  async submitFeedback(
    id: number,
    dto: CreateFeedbackDto,
    actor: AuthenticatedUser,
  ) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException(
          'Only the owning requester can submit feedback',
        );
      }

      if (request.status !== RequestStatus.CLOSED) {
        throw new ConflictException(
          `Feedback can only be submitted for CLOSED requests (current status: ${request.status})`,
        );
      }

      const existing = await this.store.findFeedbackByRequestId(id);
      if (existing) {
        throw new ConflictException(
          `Feedback has already been submitted for request #${id}`,
        );
      }

      if (!request.resolvedByTechnicianId) {
        throw new ConflictException(
          `Request #${id} has no attributed resolving technician`,
        );
      }

      return this.store.createFeedback({
        requestId: id,
        requesterId: actor.id,
        technicianId: request.resolvedByTechnicianId,
        rating: dto.rating,
        comment: dto.comment ?? null,
      });
    });
  }
}
