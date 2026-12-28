import { DomainError } from '../../../common/errors/domain-error.js';
import { UserNotFoundError } from '../domain/errors/user-not-found.error.js';
import { UserAlreadyExistsError } from '../domain/errors/user-already-exists.error.js';
import { InfrastructureError } from '../../../infrastructure/errors/infrastructure-error.js';
import { DatabaseRecordNotFoundError } from '../../../infrastructure/errors/db-record-not-found.error.js';
import { DatabaseUniqueConstraintError } from '../../../infrastructure/errors/db-unique-constraint.error.js';
//-------------------------------------------------------------------------------------//

export const USER_INFRASTRUCTURE_ERROR_MAP = new Map<
  new () => InfrastructureError,
  new () => DomainError
>([
  [DatabaseRecordNotFoundError, UserNotFoundError],
  [DatabaseUniqueConstraintError, UserAlreadyExistsError],
]);
