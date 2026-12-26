import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class ResponseTransformInterceptor<T> implements NestInterceptor<T, unknown> {
  private readonly logger = new Logger('RequestFlow');

  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<unknown> {
    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string }>();
    const requestId = req.requestId ?? '-';
    const start = Date.now();

    this.logger.log(`[${requestId}] 3. Interceptor -> Before controller handler`);

    return next.handle().pipe(
      tap(() => {
        this.logger.log(
          `[${requestId}] 6. Interceptor -> After handler (${Date.now() - start}ms), wrapping response`,
        );
      }),
      map((data) => ({
        success: true,
        requestId,
        timestamp: new Date().toISOString(),
        data,
      })),
    );
  }
}
