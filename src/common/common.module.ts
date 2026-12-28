import { Module } from '@nestjs/common';
import { LoggerService } from './logger/logger.service.js';
import { AppGateway } from './websocket/app.gateway.js';
import { UNIT_OF_WORK } from './unit-of-work/unit-of-work.constans.js';
import { PrismaOrgUnitOfWork } from './unit-of-work/prisma/prisma-org-unit-of-work.js';
import { PrismaModule } from '../infrastructure/prisma/prisma.module.js';

//-------------------------------------------------------------------------------------//

@Module({
  imports: [PrismaModule],
  providers: [
    LoggerService,
    AppGateway,
    {
      provide: UNIT_OF_WORK,
      useClass: PrismaOrgUnitOfWork,
    },
  ],
  exports: [LoggerService, UNIT_OF_WORK],
})
export class CommonModule {}
