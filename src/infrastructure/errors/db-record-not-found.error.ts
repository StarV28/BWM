import { InfrastructureError } from './infrastructure-error.js';

//-------------------------------------------------------------------------------------//
export class DatabaseRecordNotFoundError extends InfrastructureError {
  readonly code = 'DATABASE_RECORD_NOT_FOUND';
  constructor() {
    super('Database record not found');
  }
}
