import { Injectable } from '@nestjs/common';
import { getRequestId } from '../als/context-request.js';

//-------------------------------------------------------------------------------------//
@Injectable()
export class LoggerService {
  //---------------------------------------//

  log(data: { message: string; context?: string; metadata?: object }) {
    console.log({
      level: 'info',
      requestId: getRequestId(),
      ...data,
    });
  }
  //---------------------------------------//
  private serializeError(error: unknown) {
    if (error instanceof Error) {
      return {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }
    return error;
  }
  //---------------------------------------//
  error(message: string, error?: unknown, context?: string) {
    console.log({
      level: 'error',
      requestId: getRequestId(),
      context,
      message,
      error: this.serializeError(error),
    });
  }
}
