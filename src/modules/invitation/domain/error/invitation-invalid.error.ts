import { DomainError } from '../../../../common/errors/domain-error.js';

export class InvitationInvalidError extends DomainError {
  readonly code: 'INVALID_INVITATION';

  constructor() {
    super('Invitation invalid');
  }
}
