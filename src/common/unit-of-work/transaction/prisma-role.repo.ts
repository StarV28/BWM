import { Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import { IRoleRepository } from '../prisma/unit-of-work.interface.js';
import type {
  SystemRoleName,
  PrismaRoleData,
  SystemRole,
} from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import { RoleMapper } from '../mapper/role.mapper.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class PrismaRoleRepo implements IRoleRepository {
  constructor(private readonly tx: Prisma.TransactionClient) {}

  async findSystemRoleByName(name: SystemRoleName): Promise<SystemRole> {
    const role: PrismaRoleData = await this.tx.role.findFirstOrThrow({
      where: { name, scope: 'SYSTEM' },
    });

    return RoleMapper.toSystemRole(role);
  }
}
