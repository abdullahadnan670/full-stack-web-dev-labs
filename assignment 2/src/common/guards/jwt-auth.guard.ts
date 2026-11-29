import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthenticatedUser } from '../decorators/current-user.decorator';
import { UsersService } from '../../users/users.service';
import { JwtPayload } from '../../auth/auth.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger('Lifecycle');

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string; user?: AuthenticatedUser }>();
    const requestId = req.requestId ?? '-';
    this.logger.log(`[${requestId}] Guard(JwtAuthGuard) -> checking Bearer token`);

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      this.logger.warn(
        `[${requestId}] Guard(JwtAuthGuard) -> REJECTED 401 (missing Bearer token); skipping RolesGuard, Interceptor, Pipes, Controller`,
      );
      throw new UnauthorizedException('Missing or invalid authorization token');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      this.logger.warn(
        `[${requestId}] Guard(JwtAuthGuard) -> REJECTED 401 (empty token); skipping RolesGuard, Interceptor, Pipes, Controller`,
      );
      throw new UnauthorizedException('Missing or invalid authorization token');
    }

    try {
      const secret =
        this.configService.get<string>('JWT_SECRET') || 'dev-fixflow-secret-key';
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret,
      });

      const user = await this.usersService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User account no longer exists');
      }

      req.user = {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      };
      this.logger.log(
        `[${requestId}] Guard(JwtAuthGuard) -> PASSED (userId=${user.id}, role=${user.role})`,
      );
      return true;
    } catch {
      this.logger.warn(
        `[${requestId}] Guard(JwtAuthGuard) -> REJECTED 401 (invalid/expired token); skipping RolesGuard, Interceptor, Pipes, Controller`,
      );
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
