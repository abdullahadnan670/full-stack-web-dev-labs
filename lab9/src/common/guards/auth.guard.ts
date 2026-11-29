import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

export interface AuthUserPayload {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger('RequestFlow');

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string; user?: AuthUserPayload }>();
    const requestId = req.requestId ?? '-';

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      this.logger.log(`[${requestId}] 2. Guard(AuthGuard) -> Public route allowed`);
      return true;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      this.logger.warn(`[${requestId}] 2. Guard(AuthGuard) -> Rejected 401 (Please login first)`);
      throw new UnauthorizedException('Please login first to perform this action');
    }

    const token = authHeader.slice(7).trim();
    try {
      const decoded = JSON.parse(
        Buffer.from(token, 'base64url').toString('utf8'),
      ) as AuthUserPayload;
      if (!decoded || !decoded.id || !decoded.email || !decoded.role) {
        throw new Error('Invalid token payload');
      }
      req.user = decoded;
      this.logger.log(
        `[${requestId}] 2. Guard(AuthGuard) -> Authenticated user #${decoded.id} (${decoded.role})`,
      );
      return true;
    } catch {
      this.logger.warn(`[${requestId}] 2. Guard(AuthGuard) -> Rejected 401 (Invalid token)`);
      throw new UnauthorizedException('Invalid or expired session token');
    }
  }
}
