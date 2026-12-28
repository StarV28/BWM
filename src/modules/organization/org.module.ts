import { PrismaOrgRepo } from './repository/prisma-org.repo.js';
import { Module } from '@nestjs/common';
import { OrganizationController } from './controller/organization.controller.js';
import { OrgService } from './service/org.service.js';
import { ORGANIZATION_REPOSITORY } from './org.constants.js';
import { PrismaModule } from '../../infrastructure/prisma/prisma.module.js';
import { CommonModule } from '../../common/common.module.js';

//-------------------------------------------------------------------------------------//
@Module({
  imports: [PrismaModule, CommonModule],
  controllers: [OrganizationController],
  providers: [
    OrgService,
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: PrismaOrgRepo,
    },
  ],
})
export class OrgModule {}
