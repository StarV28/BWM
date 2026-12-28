import { Inject, Injectable } from '@nestjs/common';
import type {
  ResCreateInvitation,
  ResValidInvite,
} from '../domain/type/invite.type.js';
import type { IInviteService } from './invite.service.interface.js';
import type {
  IInvitationUnitOfWorkContext,
  IUnitOfWork,
} from '../../../common/unit-of-work/prisma/unit-of-work.interface.js';
import { MembershipNotFoundError } from '../domain/error/membership-not-found.error.js';
import { InvitationPermissionDeniedError } from '../domain/error/invitation-permission-denied.error.js';
import { MembershipExistsError } from '../domain/error/membership-exists.error.js';
import { randomBytes, createHash } from 'node:crypto';
import { InvitationsExistsError } from '../domain/error/invitation-exists.error.js';
import { InvitationRolesInvalidError } from '../domain/error/invitation-role-invalid.error.js';
import { UNIT_OF_WORK } from '../../../common/unit-of-work/unit-of-work.constans.js';
import { InviteQueryRepo } from '../repository/queryRepo/invite-query.repo.js';
import { InvitationInvalidError } from '../domain/error/invitation-invalid.error.js';
import { InvitationExpiredError } from '../domain/error/invitation-expired.error.js';
import { ConfigService } from '@nestjs/config';

//-------------------------------------------------------------------------------------//

@Injectable()
export class InviteService implements IInviteService {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly uow: IUnitOfWork<IInvitationUnitOfWorkContext>,
    private readonly repoQuery: InviteQueryRepo,
    private readonly config: ConfigService,
  ) {}
  //---------------------------------------//
  create(
    organizationId: number,
    createdByUserId: number,
    email: string,
    roleIds: number[],
  ): Promise<ResCreateInvitation> {
    return this.uow.execute(async (context) => {
      const membership = await context.membershipRepo.findByUserAndOrganization(
        createdByUserId,
        organizationId,
      );
      if (!membership) throw new MembershipNotFoundError();

      const roles = await context.membershipRoleRepo.findRolesByMembershipId(
        membership.id,
      );

      const isAdmin = roles.some(
        (role) => role.name === 'ADMIN' && role.scope === 'SYSTEM',
      );
      if (!isAdmin) throw new InvitationPermissionDeniedError();

      const newUserMembership =
        await context.membershipRepo.findByEmailAndOrganization(
          email,
          organizationId,
        );

      if (newUserMembership) throw new MembershipExistsError();

      const inviteChange =
        await context.inviteRepo.findActiveInviteByEmailAndOrgId(
          email,
          organizationId,
        );
      if (inviteChange !== null) throw new InvitationsExistsError();

      if (roleIds.length === 0) {
        throw new InvitationRolesInvalidError();
      }
      if (new Set(roleIds).size !== roleIds.length)
        throw new InvitationRolesInvalidError();
      const rolesNewUser = await context.inviteRepo.findRoleByIds(roleIds);
      if (rolesNewUser.length !== roleIds.length)
        throw new InvitationRolesInvalidError();

      const hasInviteOrgRole = rolesNewUser.some(
        (role) =>
          role.scope === 'ORGANIZATION' &&
          role.organizationId !== organizationId,
      );
      if (hasInviteOrgRole) throw new InvitationRolesInvalidError();

      const token = randomBytes(32).toString('hex');
      const tokenHash = createHash('sha256').update(token).digest('hex');
      const expiresAt = new Date();

      expiresAt.setDate(expiresAt.getDate() + 1);
      await context.inviteRepo.create(
        organizationId,
        email,
        tokenHash,
        expiresAt,
        membership.id,
        roleIds,
      );

      const frontendUrl = this.config.getOrThrow<string>('FRONTEND_URL');

      const inviteUrl = `${frontendUrl}/invitations?token=${token}`;

      return {
        inviteUrl: inviteUrl,
      };
    });
  }
  //---------------------------------------//
  async validateInvitation(token: string): Promise<ResValidInvite> {
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const result = await this.repoQuery.validate(tokenHash);

    if (!result) throw new InvitationInvalidError();

    if (result.expiresAt.getTime() <= Date.now())
      throw new InvitationExpiredError();

    return {
      org: result.org,
      email: result.email,
    };
  }
}
