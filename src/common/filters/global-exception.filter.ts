import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { getRequestId } from '../als/context-request.js';
import { DomainError } from '../errors/domain-error.js';
import { LoggerService } from '../../common/logger/logger.service.js';
import { InfrastructureError } from '../errors/infrastructure.error.js';
import { DOMAIN_ERROR_STATUS_MAP } from '../errors/domain-error-status-map.js';
import type { Response } from 'express';

//-------------------------------------------------------------------------------------//

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  //---------------------------------------//
  constructor(private readonly logger: LoggerService) {}

  //---------------------------------------//
  private sendInternalError(res: Response, requestId: string) {
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      requestId,
    });
  }

  //---------------------------------------//
  private handleDomainError(
    res: Response,
    error: DomainError,
    requestId: string,
  ) {
    const status =
      DOMAIN_ERROR_STATUS_MAP[
        error.code as keyof typeof DOMAIN_ERROR_STATUS_MAP
      ] ?? HttpStatus.INTERNAL_SERVER_ERROR;
    return res.status(status).json({
      statusCode: status,
      code: error.code,
      message: error.message,
      requestId,
    });
  }

  //---------------------------------------//
  private handleInfrastructureError(
    res: Response,
    error: InfrastructureError,
    requestId: string,
  ) {
    this.logger.error(
      'Infrastructure error',
      error,
      GlobalExceptionFilter.name,
    );

    return this.sendInternalError(res, requestId);
  }

  //---------------------------------------//
  private handleHttpException(
    res: Response,
    error: HttpException,
    requestId: string,
  ) {
    const status = error.getStatus();

    return res.status(status).json({
      statusCode: status,
      message: error.message,
      requestId,
    });
  }

  //---------------------------------------//
  private handleUnknownError(res: Response, error: unknown, requestId: string) {
    this.logger.error('Unhandled exception', error, GlobalExceptionFilter.name);

    return this.sendInternalError(res, requestId);
  }
  //---------------------------------------//
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const requestId = getRequestId();

    if (exception instanceof DomainError) {
      return this.handleDomainError(res, exception, requestId);
    }

    if (exception instanceof InfrastructureError) {
      return this.handleInfrastructureError(res, exception, requestId);
    }

    if (exception instanceof HttpException) {
      return this.handleHttpException(res, exception, requestId);
    }

    return this.handleUnknownError(res, exception, requestId);
  }
}
