import { USER_INFRASTRUCTURE_ERROR_MAP } from './user-infrastructure-error.registry.js';
import { InfrastructureError } from '../../../infrastructure/errors/infrastructure-error.js';

//-------------------------------------------------------------------------------------//

export class UserInfrastructureErrorMapper {
  static map(error: unknown): Error {
    if (error instanceof InfrastructureError) {
      const ErrorClass = USER_INFRASTRUCTURE_ERROR_MAP.get(
        error.constructor as new () => InfrastructureError,
      );
      if (ErrorClass) {
        return new ErrorClass();
      }
    }
    return error instanceof Error ? error : new Error(String(error));
  }
}
