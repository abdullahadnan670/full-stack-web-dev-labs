import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
export declare class ResponseTransformInterceptor<T> implements NestInterceptor<T, unknown> {
    private readonly logger;
    intercept(context: ExecutionContext, next: CallHandler<T>): Observable<unknown>;
}
