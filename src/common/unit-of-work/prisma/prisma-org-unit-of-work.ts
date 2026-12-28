import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { PrismaTransactionOrganizationRepo } from '../transaction/prisma-transaction-organization.repo.js';
import { PrismaMembershipRepo } from '../transaction/prisma-membership.repo.js';
import { PrismaMembershipRoleRepo } from '../transaction/prisma-membership-role.repo.js';
import {
  IUnitOfWork,
  IOrganizationUnitOfWorkContext,
} from './unit-of-work.interface.js';
import { PrismaRoleRepo } from '../transaction/prisma-role.repo.js';
import { PrismaErrorMapper } from '../../../infrastructure/errors/prisma-error.mapper.js';

//-------------------------------------------------------------------------------------//
@Injectable()
export class PrismaOrgUnitOfWork implements IUnitOfWork<IOrganizationUnitOfWorkContext> {
  constructor(private readonly prisma: PrismaService) {}

  async execute<T>(
    callback: (context: IOrganizationUnitOfWorkContext) => Promise<T>,
  ): Promise<T> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const context: IOrganizationUnitOfWorkContext = {
          organizationRepo: new PrismaTransactionOrganizationRepo(tx),
          membershipRepo: new PrismaMembershipRepo(tx),
          membershipRoleRepo: new PrismaMembershipRoleRepo(tx),
          roleRepo: new PrismaRoleRepo(tx),
        };

        return callback(context);
      });
    } catch (err) {
      throw PrismaErrorMapper.map(err);
    }
  }
}
