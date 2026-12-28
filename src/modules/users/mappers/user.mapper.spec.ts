// import { Test, TestingModule } from '@nestjs/testing';
import { UserMapper } from './user.mapper.js';
import { makePrismaUser } from '../factories/prisma-user.factory.js';

//-------------------------------------------------------------------------------------//
describe('UserMapper', () => {
  //---------------------------------------//

  describe('mapper user', () => {
    it('should mapping user', () => {
      const prismaUser = makePrismaUser();

      const user = UserMapper.toDomain(prismaUser);

      expect(user).toEqual({
        id: prismaUser.id,
        name: prismaUser.name,
        email: prismaUser.email,
        createdAt: prismaUser.createdAt,
        updatedAt: prismaUser.updatedAt,
      });
    });
  });
});
