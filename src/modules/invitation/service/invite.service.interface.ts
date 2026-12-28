import {
  ResCreateInvitation,
  ResValidInvite,
} from '../domain/type/invite.type.js';

//-------------------------------------------------------------------------------------//

export interface IInviteService {
  create(
    organizationId: number,
    createdByUserId: number,
    email: string,
    roleIds: number[],
  ): Promise<ResCreateInvitation>;
  validateInvitation(token: string): Promise<ResValidInvite>;
}
