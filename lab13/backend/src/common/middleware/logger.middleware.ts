import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('RequestFlow');

  use(
    req: Request & { requestId?: string },
    res: Response,
    next: NextFunction,
  ): void {
    const start = Date.now();
    const requestId = randomUUID().slice(0, 8);
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    this.logger.log(`[${requestId}] 1. Middleware -> ${req.method} ${req.originalUrl}`);

    res.on('finish', () => {
      const durationMs = Date.now() - start;
      this.logger.log(
        `[${requestId}] 7. Response Finish -> ${req.method} ${req.originalUrl} ${res.statusCode} (${durationMs}ms)`,
      );
    });

    next();
  }
}
