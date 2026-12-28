import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { IInvitationRepository } from './invite.repo.interface.js';
import { Invite } from '../domain/type/invite.type.js';
import { InviteMapper } from '../mapper/invite.mapper.js';
import { RoleMapper } from '../../../common/unit-of-work/mapper/role.mapper.js';
import type { Role } from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';

//-------------------------------------------------------------------------------------//
@Injectable()
export class InvitationRepo implements IInvitationRepository {
  constructor(private readonly tx: Prisma.TransactionClient) {}

  //---------------------------------------//
  async findActiveInviteByEmailAndOrgId(
    email: string,
    organizationId: number,
  ): Promise<Invite | null> {
    const res = await this.tx.invitation.findFirst({
      where: {
        organizationId,
        email,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        invitationRoles: true,
      },
    });

    return res ? InviteMapper.toDomain(res) : null;
  }
  //---------------------------------------//
  async create(
    organizationId: number,
    email: string,
    tokenHash: string,
    expiresAt: Date,
    createdByMembershipId: number,
    roleIds: number[],
  ): Promise<Invite> {
    const res = await this.tx.invitation.create({
      data: {
        organizationId,
        email,
        expiresAt,
        createdByMembershipId,
        tokenHash: tokenHash,
        invitationRoles: {
          create: roleIds.map((roleId) => ({ roleId })),
        },
      },
      include: {
        invitationRoles: true,
      },
    });

    return InviteMapper.toDomain(res);
  }
  //---------------------------------------//
  async findRoleByIds(roleIds: number[]): Promise<Role[]> {
    const res = await this.tx.role.findMany({
      where: {
        id: {
          in: roleIds,
        },
      },
    });
    const role = res.map((r) => RoleMapper.toDomain(r));
    return role;
  }
}
