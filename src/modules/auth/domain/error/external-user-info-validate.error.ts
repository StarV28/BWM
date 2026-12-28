import { DomainError } from '../../../../common/errors/domain-error.js';

export class ExternalUserInfoValidationError extends DomainError {
  readonly code = 'EXTERNAL_USER_INFO_VALIDATION_ERROR';

  constructor() {
    super('External user information has an invalid format');
  }
}
