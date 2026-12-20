import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AuthUserPayload } from './auth.guard';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger('RequestFlow');

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string; user?: AuthUserPayload }>();
    const requestId = req.requestId ?? '-';

    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    if (!req.user || !requiredRoles.includes(req.user.role)) {
      this.logger.warn(`[${requestId}] 2b. Guard(RolesGuard) -> Rejected 403`);
      throw new ForbiddenException('You do not have permission for this action');
    }

    this.logger.log(
      `[${requestId}] 2b. Guard(RolesGuard) -> Role ${req.user.role} authorized`,
    );
    return true;
  }
}
