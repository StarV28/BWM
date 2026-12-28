import { DomainError } from '../../../../common/errors/domain-error.js';

export class InvitationExpiredError extends DomainError {
  readonly code: 'INVITATION_EXPIRED';

  constructor() {
    super('The invitation has expired.');
  }
}
