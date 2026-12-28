import { DomainError } from '../../../../common/errors/domain-error.js';

//-------------------------------------------------------------------------------------//
export class AuthEmailAlreadyExistError extends DomainError {
  readonly code = 'AUTH_EMAIL_ALREADY_EXISTS';

  constructor() {
    super('OAuth Email already exists');
  }
}
