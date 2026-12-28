import type { User as PrismaUser } from '@prisma/client';
import type { User } from '../../../shared/domain/user/user.type.js';

//-------------------------------------------------------------------------------------//

export class UserMapper {
  static toDomain(user: PrismaUser): User {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
