import { DomainError } from '../../../../common/errors/domain-error.js';

export class InvitationRolesInvalidError extends DomainError {
  readonly code: 'INVALID_DATA_ROLE';

  constructor() {
    super('Invalid data role');
  }
}
