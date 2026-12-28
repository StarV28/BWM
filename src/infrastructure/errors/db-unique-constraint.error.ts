import { InfrastructureError } from './infrastructure-error.js';

export class DatabaseUniqueConstraintError extends InfrastructureError {
  readonly code = 'DATABASE_UNIQUE_CONSTRAINT';
  constructor(readonly target?: string) {
    super('Database unique constraint');
  }
}
