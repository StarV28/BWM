import { DomainError } from '../../../../common/errors/domain-error.js';

export class MembershipNotFoundError extends DomainError {
  readonly code: 'MEMBERSHIP_NOT_FOUND';

  constructor() {
    super('Membership not found');
  }
}
