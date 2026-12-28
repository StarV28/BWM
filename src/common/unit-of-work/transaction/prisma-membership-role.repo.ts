import { Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import { IMembershipRoleRepository } from '../prisma/unit-of-work.interface.js';
import type {
  MembershipRole,
  Role,
} from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import { RoleMapper } from '../mapper/role.mapper.js';

//-------------------------------------------------------------------------------------//
@Injectable()
export class PrismaMembershipRoleRepo implements IMembershipRoleRepository {
  constructor(private readonly tx: Prisma.TransactionClient) {}
  //---------------------------------------//

  create(membershipId: number, roleId: number): Promise<MembershipRole> {
    return this.tx.membershipRole.create({ data: { membershipId, roleId } });
  }
  //---------------------------------------//
  async findRolesByMembershipId(membershipId: number): Promise<Role[]> {
    const membershipRoles = await this.tx.membershipRole.findMany({
      where: { membershipId },
      include: { role: true },
    });

    return membershipRoles.map((r) => RoleMapper.toDomain(r.role));
  }
}
