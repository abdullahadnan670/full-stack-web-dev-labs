import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthenticatedUser } from '../decorators/current-user.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../enums/role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger('Lifecycle');

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string; user?: AuthenticatedUser }>();
    const requestId = req.requestId ?? '-';

    if (!requiredRoles || requiredRoles.length === 0) {
      this.logger.log(`[${requestId}] Guard(RolesGuard) -> PASSED (no role restriction)`);
      return true;
    }

    const user = req.user;
    if (!user || !requiredRoles.includes(user.role)) {
      this.logger.warn(
        `[${requestId}] Guard(RolesGuard) -> REJECTED 403 (role=${user?.role ?? 'none'}, required=${requiredRoles.join(',')})`,
      );
      throw new ForbiddenException('You do not have permission to perform this action');
    }

    this.logger.log(
      `[${requestId}] Guard(RolesGuard) -> PASSED (role=${user.role})`,
    );
    return true;
  }
}
