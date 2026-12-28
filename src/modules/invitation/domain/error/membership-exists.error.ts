import { DomainError } from '../../../../common/errors/domain-error.js';

export class MembershipExistsError extends DomainError {
  readonly code: 'MEMBERSHIP_EXISTS_ERROR';

  constructor() {
    super('This membership already exists');
  }
}
