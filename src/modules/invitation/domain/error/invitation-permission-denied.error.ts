import { DomainError } from '../../../../common/errors/domain-error.js';

export class InvitationPermissionDeniedError extends DomainError {
  readonly code: 'FORBIDDEN_EXCEPTION_ERROR';

  constructor() {
    super("Don't have access");
  }
}
