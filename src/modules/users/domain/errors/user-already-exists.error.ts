import { DomainError } from '../../../../common/errors/domain-error.js';

export class UserAlreadyExistsError extends DomainError {
  readonly code = 'USER_ALREADY_EXISTS';
  constructor() {
    super('User already exist');
  }
}
