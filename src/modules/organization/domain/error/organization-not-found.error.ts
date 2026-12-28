import { DomainError } from '../../../../common/errors/domain-error.js';

export class OrganizationNotFoundError extends DomainError {
  readonly code = 'ORGANIZATION_NOT_FOUND';
  constructor() {
    super('Organization not found');
  }
}
