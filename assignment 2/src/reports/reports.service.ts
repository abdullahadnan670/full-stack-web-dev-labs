import { Inject, Injectable } from '@nestjs/common';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';
import { FIXFLOW_STORE } from '../storage/storage.tokens';
import { FixFlowStore, ServiceRequestRecord } from '../storage/storage.types';

@Injectable()
export class ReportsService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  private countByStatus(requests: ServiceRequestRecord[]) {
    const counts: Record<RequestStatus, number> = {
      [RequestStatus.OPEN]: 0,
      [RequestStatus.ASSIGNED]: 0,
      [RequestStatus.IN_PROGRESS]: 0,
      [RequestStatus.RESOLVED]: 0,
      [RequestStatus.CLOSED]: 0,
      [RequestStatus.CANCELLED]: 0,
    };

    for (const r of requests) {
      counts[r.status] += 1;
    }
    return counts;
  }

  async getDashboard(actor: AuthenticatedUser) {
    const allRequests = await this.store.listRequests();

    if (actor.role === Role.REQUESTER) {
      const ownRequests = allRequests.filter((r) => r.requesterId === actor.id);
      return {
        role: Role.REQUESTER,
        totalRequests: ownRequests.length,
        countsByStatus: this.countByStatus(ownRequests),
      };
    }

    if (actor.role === Role.TECHNICIAN) {
      const assignedRequests = allRequests.filter(
        (r) => r.assignedTechnicianId === actor.id,
      );
      const countsByStatus = this.countByStatus(assignedRequests);
      const currentWorkload =
        countsByStatus[RequestStatus.ASSIGNED] +
        countsByStatus[RequestStatus.IN_PROGRESS];

      return {
        role: Role.TECHNICIAN,
        totalAssignedRequests: assignedRequests.length,
        countsByStatus,
        currentWorkload,
      };
    }

    // DISPATCHER: system-wide counts by status & category, workload & ratings per technician
    const [categories, users, allFeedback] = await Promise.all([
      this.store.listCategories(false),
      this.store.listUsers(),
      this.store.listFeedback(),
    ]);

    const countsByStatus = this.countByStatus(allRequests);

    const countsByCategory = categories.map((cat) => ({
      categoryId: cat.id,
      name: cat.name,
      active: cat.active,
      count: allRequests.filter((r) => r.categoryId === cat.id).length,
    }));

    const technicians = users.filter((u) => u.role === Role.TECHNICIAN);
    const technicianStats = technicians.map((tech) => {
      const techRequests = allRequests.filter(
        (r) => r.assignedTechnicianId === tech.id,
      );
      const techStatusCounts = this.countByStatus(techRequests);
      const currentWorkload =
        techStatusCounts[RequestStatus.ASSIGNED] +
        techStatusCounts[RequestStatus.IN_PROGRESS];

      const techFeedback = allFeedback.filter(
        (f) => f.technicianId === tech.id,
      );
      const feedbackCount = techFeedback.length;
      const averageRating =
        feedbackCount === 0
          ? null
          : Math.round(
              (techFeedback.reduce((sum, f) => sum + f.rating, 0) /
                feedbackCount) *
                100,
            ) / 100;

      return {
        technicianId: tech.id,
        fullName: tech.fullName,
        assignedCount: techStatusCounts[RequestStatus.ASSIGNED],
        inProgressCount: techStatusCounts[RequestStatus.IN_PROGRESS],
        currentWorkload,
        feedbackCount,
        averageRating,
      };
    });

    return {
      role: Role.DISPATCHER,
      totalRequests: allRequests.length,
      countsByStatus,
      countsByCategory,
      technicians: technicianStats,
    };
  }
}
