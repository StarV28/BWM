import { DomainError } from '../../../common/errors/domain-error.js';
import { InfrastructureError } from '../../../infrastructure/errors/infrastructure-error.js';
import { DatabaseUniqueConstraintError } from '../../../infrastructure/errors/db-unique-constraint.error.js';
import { AuthIdentityAlreadyExistsError } from '../domain/error/auth-identity-already-exists.error.js';
//-------------------------------------------------------------------------------------//

interface DomainErrorConstructor {
  new (): DomainError;
}

interface InfrastructureErrorConstructor {
  new (): InfrastructureError;
}

//-------------------------------------------------------------------------------------//
export const AUTH_INFRASTRUCTURE_ERROR_MAP = new Map<
  InfrastructureErrorConstructor,
  DomainErrorConstructor
>([[DatabaseUniqueConstraintError, AuthIdentityAlreadyExistsError]]);
