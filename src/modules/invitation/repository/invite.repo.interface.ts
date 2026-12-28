import { Invite } from '../domain/type/invite.type.js';
import { Role } from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';

export interface IInvitationRepository {
  findActiveInviteByEmailAndOrgId(
    email: string,
    organizationId: number,
  ): Promise<Invite | null>;
  create(
    organizationId: number,
    email: string,
    tokenHash: string,
    expiresAt: Date,
    createdByMembershipId: number,
    roleIds: number[],
  ): Promise<Invite>;
  findRoleByIds(roleIds: number[]): Promise<Role[]>;
}
