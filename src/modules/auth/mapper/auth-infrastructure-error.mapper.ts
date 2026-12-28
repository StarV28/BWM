import { AUTH_INFRASTRUCTURE_ERROR_MAP } from './auth-infrastructure-error.registry.js';
import { InfrastructureError } from '../../../infrastructure/errors/infrastructure-error.js';
import { DatabaseUniqueConstraintError } from '../../../infrastructure/errors/db-unique-constraint.error.js';
import { AuthIdentityAlreadyExistsError } from '../domain/error/auth-identity-already-exists.error.js';
import { AuthEmailAlreadyExistError } from '../domain/error/auth-email-already-exist.error.js';

//-------------------------------------------------------------------------------------//

export class AuthInfrastructureErrorMapper {
  static map(error: unknown): Error {
    if (error instanceof InfrastructureError) {
      const ErrorClass = AUTH_INFRASTRUCTURE_ERROR_MAP.get(
        error.constructor as new () => InfrastructureError,
      );
      if (ErrorClass) {
        if (error instanceof DatabaseUniqueConstraintError) {
          if (error.target?.includes('email')) {
            return new AuthEmailAlreadyExistError();
          }

          if (
            error.target?.includes('provider') &&
            error.target?.includes('providerUserId')
          ) {
            return new AuthIdentityAlreadyExistsError();
          }
        }

        return new ErrorClass();
      }
    }
    return error instanceof Error ? error : new Error(String(error));
  }
}
