import { DomainError } from '../../../../common/errors/domain-error.js';

//-------------------------------------------------------------------------------------//

export class ExternalAuthenticationError extends DomainError {
  readonly code = 'EXTERNAL_AUTHENTICATION_ERROR';

  constructor() {
    super('External authentication failed');
  }
}
