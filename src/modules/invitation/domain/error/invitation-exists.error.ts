import { DomainError } from '../../../../common/errors/domain-error.js';

export class InvitationsExistsError extends DomainError {
  readonly code: 'INVITATIONS_EXISTS_ERROR';

  constructor() {
    super('Invitations already exists');
  }
}
