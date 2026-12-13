import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';

export interface WrappedResponse<T> {
  success: true;
  data: T;
  requestId: string;
}

@Injectable()
export class ResponseWrapperInterceptor<T>
  implements NestInterceptor<T, WrappedResponse<T>>
{
  private readonly logger = new Logger('Lifecycle');

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<WrappedResponse<T>> {
    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string }>();
    const requestId = req.requestId ?? '-';

    this.logger.log(`[${requestId}] Interceptor(ResponseWrapper) -> before handler`);

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(
            `[${requestId}] Interceptor(ResponseWrapper) -> wrapping success response`,
          );
        },
        error: (err: unknown) => {
          const message = err instanceof Error ? err.message : 'Unknown error';
          this.logger.warn(
            `[${requestId}] Interceptor(ResponseWrapper) -> error propagated without wrapping (${message})`,
          );
        },
      }),
      map((data) => {
        if (
          data &&
          typeof data === 'object' &&
          'success' in data &&
          'requestId' in data
        ) {
          return data as unknown as WrappedResponse<T>;
        }
        return {
          success: true as const,
          data,
          requestId,
        };
      }),
    );
  }
}
