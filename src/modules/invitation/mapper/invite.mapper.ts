import { InvitePrisma, Invite } from '../domain/type/invite.type.js';

//-------------------------------------------------------------------------------------//

export class InviteMapper {
  //---------------------------------------//
  static toDomain(invite: InvitePrisma): Invite {
    const roles = invite.invitationRoles.map((r) => r.roleId);
    return {
      id: invite.id,
      organizationId: invite.organizationId,
      email: invite.email,
      expiresAt: invite.expiresAt,
      createdAt: invite.createdAt,
      createdByMembershipId: invite.createdByMembershipId,
      roleIds: roles,
    };
  }
}
