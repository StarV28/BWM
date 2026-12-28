import { DomainError } from '../../../../common/errors/domain-error.js';

export class ExternalUserInfoError extends DomainError {
  readonly code = 'EXTERNAL_USER_INFO_ERROR';

  constructor() {
    super('Failed to retrieve user information from external provider');
  }
}
