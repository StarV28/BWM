import { Injectable, NestMiddleware } from '@nestjs/common';
import { als } from '../als/als.js';
import { randomUUID } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

//-------------------------------------------------------------------------------------//
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const requestId = randomUUID();

    als.run({ requestId }, () => {
      res.setHeader('x-request-id', requestId);

      next();
    });
  }
}
