import { PrismaInviteUnitOfWork } from '../../common/unit-of-work/prisma/prisma-invite-unit-of-work.js';
import { Module } from '@nestjs/common';
import { InviteController } from './controller/invite.controller.js';
import { InviteService } from './service/invite.service.js';
import { UNIT_OF_WORK } from '../../common/unit-of-work/unit-of-work.constans.js';
import { PrismaModule } from '../../infrastructure/prisma/prisma.module.js';
import { CommonModule } from '../../common/common.module.js';
import { InviteQueryRepo } from './repository/queryRepo/invite-query.repo.js';

//-------------------------------------------------------------------------------------//

@Module({
  imports: [PrismaModule, CommonModule],
  controllers: [InviteController],
  providers: [
    InviteService,
    InviteQueryRepo,
    {
      provide: UNIT_OF_WORK,
      useClass: PrismaInviteUnitOfWork,
    },
  ],
})
export class InvitationModule {}
