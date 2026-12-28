import { Injectable } from '@nestjs/common';
import { AuthRepository } from './auth-repository.interface.js';
import { User } from '../../../shared/domain/user/user.type.js';
import { PrismaErrorMapper } from '../../../infrastructure/errors/prisma-error.mapper.js';
import { AuthInfrastructureErrorMapper } from '../mapper/auth-infrastructure-error.mapper.js';
import type {
  ExternalIdentity,
  OAuthProvider,
} from '../domain/type/external-identity.js';
import { PrismaService } from '../../../infrastructure/prisma//prisma.service.js';
import { UserMapper } from '../../users/mappers/user.mapper.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class PrismaAuthRepository implements AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  //---------------------------------------//
  private handleError(error: unknown): never {
    const infrastructureError = PrismaErrorMapper.map(error);
    throw AuthInfrastructureErrorMapper.map(infrastructureError);
  }

  private async execute<T>(callback: () => Promise<T>): Promise<T> {
    try {
      return await callback();
    } catch (error) {
      this.handleError(error);
    }
  }

  //---------------------------------------//
  async findUserByIdentity(
    provider: OAuthProvider,
    providerUserId: string,
  ): Promise<User | undefined> {
    return this.execute(async () => {
      const result = await this.prisma.userIdentity.findUnique({
        where: {
          provider_providerUserId: {
            provider,
            providerUserId,
          },
        },
        include: {
          user: true,
        },
      });
      return result ? UserMapper.toDomain(result.user) : undefined;
    });
  }

  //---------------------------------------//
  async createUserWithIdentity(identity: ExternalIdentity): Promise<User> {
    return this.execute(async () => {
      const user = await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: identity.email,
            name: identity.name,
          },
        });

        await tx.userIdentity.create({
          data: {
            provider: identity.provider,
            providerUserId: identity.providerUserId,
            userId: user.id,
          },
        });
        return user;
      });

      return UserMapper.toDomain(user);
    });
  }
}
