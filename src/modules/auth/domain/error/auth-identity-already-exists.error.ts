import { DomainError } from '../../../../common/errors/domain-error.js';

//-------------------------------------------------------------------------------------//

export class AuthIdentityAlreadyExistsError extends DomainError {
  readonly code = 'AUTH_IDENTITY_ALREADY_EXISTS';
  constructor() {
    super('OAuth identity already exists');
  }
}
