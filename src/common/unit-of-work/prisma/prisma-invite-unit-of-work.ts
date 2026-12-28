import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import {
  IInvitationUnitOfWorkContext,
  IUnitOfWork,
} from './unit-of-work.interface.js';
import { PrismaMembershipRepo } from '../transaction/prisma-membership.repo.js';
import { PrismaMembershipRoleRepo } from '../transaction/prisma-membership-role.repo.js';
import { PrismaErrorMapper } from '../../../infrastructure/errors/prisma-error.mapper.js';
import { InvitationRepo } from '../../../modules/invitation/repository/invite.repo.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class PrismaInviteUnitOfWork implements IUnitOfWork<IInvitationUnitOfWorkContext> {
  constructor(private readonly prisma: PrismaService) {}
  async execute<T>(
    callback: (context: IInvitationUnitOfWorkContext) => Promise<T>,
  ): Promise<T> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const context: IInvitationUnitOfWorkContext = {
          membershipRepo: new PrismaMembershipRepo(tx),
          membershipRoleRepo: new PrismaMembershipRoleRepo(tx),
          inviteRepo: new InvitationRepo(tx),
        };

        return callback(context);
      });
    } catch (err) {
      throw PrismaErrorMapper.map(err);
    }
  }
}
