import { InfrastructureError } from '../../../../common/errors/infrastructure.error.js';

export class OrganizationRoleInvalid extends InfrastructureError {
  readonly code = 'ORGANIZATION_SYSTEM_ROLE_INVALID';
  constructor(message: string) {
    super(`Invalid: ${message}`);
  }
}
