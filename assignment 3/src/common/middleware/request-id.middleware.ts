import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  private readonly logger = new Logger('Lifecycle');

  use(
    req: Request & { requestId?: string },
    res: Response,
    next: NextFunction,
  ): void {
    const start = Date.now();
    const requestId = randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    this.logger.log(
      `[${requestId}] Middleware(RequestIdMiddleware) -> ${req.method} ${req.originalUrl}`,
    );

    res.on('finish', () => {
      const durationMs = Date.now() - start;
      this.logger.log(
        `[${requestId}] ResponseFinish -> ${req.method} ${req.originalUrl} ${res.statusCode} (${durationMs}ms)`,
      );
    });

    next();
  }
}
