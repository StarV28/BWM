import { Module } from '@nestjs/common';
import { AuthService } from './service/auth.service.js';
import { PrismaAuthRepository } from './repository/prisma-auth.repository.js';
import { PrismaModule } from '../../infrastructure/prisma/prisma.module.js';
import { AUTH_REPOSITORY } from './repository/auth-repository.interface.js';
import { AuthController } from './controller/auth.controller.js';
import { GoogleOAuthService } from './service/oauth/google-oauth.service.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtService } from './service/jwt/jwt.service.js';
import { JwtStrategy } from './strategy/jwt.strategy.js';

//-------------------------------------------------------------------------------------//

@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
      }),
    }),
  ],
  providers: [
    AuthService,
    GoogleOAuthService,
    JwtService,
    JwtStrategy,
    PrismaAuthRepository,
    {
      provide: AUTH_REPOSITORY,
      useExisting: PrismaAuthRepository,
    },
  ],
  controllers: [AuthController],
})
export class AuthModule {}
