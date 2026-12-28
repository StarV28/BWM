import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js';
import { UsersModule } from './modules/users/users.module.js';
import { RequestContextMiddleware } from './common/middleware/context-request.middleware.js';
import { CommonModule } from './common/common.module.js';
import { PrismaModule } from './infrastructure/prisma/prisma.module.js';
import { ConfigModule } from './config/config.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { OrgModule } from './modules/organization/org.module.js';
import { InvitationModule } from './modules/invitation/invitation.module.js';

//-------------------------------------------------------------------------------------//

@Module({
  imports: [
    UsersModule,
    CommonModule,
    PrismaModule,
    ConfigModule,
    AuthModule,
    OrgModule,
    InvitationModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
