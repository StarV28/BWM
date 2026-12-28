import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma//prisma.service.js';
import { UserMapper } from '../mappers/user.mapper.js';
import { PrismaErrorMapper } from '../../../infrastructure/errors/prisma-error.mapper.js';
import { UserInfrastructureErrorMapper } from '../mappers/user-infrastructure-error.mapper.js';
import type { User } from '../../../shared/domain/user/user.type.js';
import { PaginateResult } from '../domain/types/user.type.js';
import type { UserRepository } from './user.repo.interface.js';
import type {
  CreateUserInput,
  UpdateUserInput,
  ListUserInput,
} from '../schema/user.schema.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  //---------------------------------------//

  private handleError(error: unknown): never {
    const infrastructureError = PrismaErrorMapper.map(error);
    throw UserInfrastructureErrorMapper.map(infrastructureError);
  }

  //---------------------------------------//
  private async execute<T>(callback: () => Promise<T>): Promise<T> {
    try {
      return await callback();
    } catch (error) {
      this.handleError(error);
    }
  }

  //---------------------------------------//

  async findAll(query: ListUserInput): Promise<PaginateResult<User>> {
    return this.execute(async () => {
      const skip = (query.page - 1) * query.limit;

      const [users, total] = await Promise.all([
        this.prisma.user.findMany({
          skip,
          take: query.limit,
        }),
        this.prisma.user.count(),
      ]);

      return { data: users.map((u) => UserMapper.toDomain(u)), total };
    });
  }
  //---------------------------------------//

  async findOne(id: number): Promise<User | undefined> {
    return this.execute(async () => {
      const user = await this.prisma.user.findUnique({
        where: { id },
      });
      return user ? UserMapper.toDomain(user) : undefined;
    });
  }
  //---------------------------------------//

  async findByEmail(email: string): Promise<User | undefined> {
    return this.execute(async () => {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });
      return user ? UserMapper.toDomain(user) : undefined;
    });
  }
  //---------------------------------------//

  async create(data: CreateUserInput): Promise<User> {
    return this.execute(async () => {
      const user = await this.prisma.user.create({
        data,
      });
      return UserMapper.toDomain(user);
    });
  }
  //---------------------------------------//

  async update(id: number, data: UpdateUserInput): Promise<User> {
    return this.execute(async () => {
      const user = await this.prisma.user.update({
        where: { id },
        data,
      });
      return UserMapper.toDomain(user);
    });
  }
  //---------------------------------------//

  async delete(id: number): Promise<void> {
    return this.execute(async () => {
      await this.prisma.user.delete({
        where: {
          id,
        },
      });
    });
  }
}
