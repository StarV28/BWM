import { InvitationForValidation } from '../../domain/type/invite.type.js';

//-------------------------------------------------------------------------------------//

export interface IInvitationQueryRepo {
  validate(token: string): Promise<InvitationForValidation | null>;
}
