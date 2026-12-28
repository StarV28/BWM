import { Module } from '@nestjs/common';
import { UsersController } from './controller/users.controller.js';
import { UsersService } from './service/users.service.js';
// import { InMemoryUserRepository } from './repository/in-memory-user.repo.js';
import { PrismaUserRepository } from '../users/repository/prisma-user.repo.js';
//--Module-------------------------------------//
import { CommonModule } from '../../common/common.module.js';
import { USER_REPOSITORY } from './users.constants.js';
import { PrismaModule } from '../../infrastructure/prisma/prisma.module.js';

//-------------------------------------------------------------------------------------//

@Module({
  imports: [CommonModule, PrismaModule],
  controllers: [UsersController],
  providers: [
    UsersService,
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
  ],
})
export class UsersModule {}
