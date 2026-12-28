import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { PrismaAuthRepository } from './prisma-auth.repository.js';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { makeAuthUser } from '../factories/auth-make-user.factory.js';
import { AuthEmailAlreadyExistError } from '../domain/error/auth-email-already-exist.error.js';
import { AuthIdentityAlreadyExistsError } from '../domain/error/auth-identity-already-exists.error.js';
import {
  identity,
  makePrismaUniqueError,
} from '../factories/auth-prisma-error.factory.js';

//-------------------------------------------------------------------------------------//
describe('PrismaAuthRepository', () => {
  let repo: PrismaAuthRepository;
  const mockAuthPrisma = {
    userIdentity: {
      findUnique: jest.fn(),
    },
    user: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockTx = {
    user: {
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
    userIdentity: {
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
  };

  //---------------------------------------//

  beforeEach(async () => {
    jest.clearAllMocks();
    mockAuthPrisma.$transaction.mockImplementation(
      async (callback: (tx: typeof mockTx) => Promise<unknown>) =>
        callback(mockTx),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaAuthRepository,
        {
          provide: PrismaService,
          useValue: mockAuthPrisma,
        },
      ],
    }).compile();

    repo = module.get<PrismaAuthRepository>(PrismaAuthRepository);
  });

  it('should be defined', () => {
    expect(repo).toBeDefined();
  });
  //---------------------------------------//
  describe('findUserByIdentity', () => {
    it('should find user by identity', async () => {
      const user = makeAuthUser();
      mockAuthPrisma.userIdentity.findUnique.mockResolvedValue({
        user,
      } as never);

      const res = await repo.findUserByIdentity(
        identity.provider,
        identity.providerUserId,
      );

      expect(mockAuthPrisma.userIdentity.findUnique).toHaveBeenCalledWith({
        where: {
          provider_providerUserId: {
            provider: 'google',
            providerUserId: 'google-123',
          },
        },
        include: {
          user: true,
        },
      });
      expect(res).toEqual(user);
    });
  });
  //---------------------------------------//
  describe('createUserWithIdentity', () => {
    it('should create user with identity', async () => {
      const user = makeAuthUser();

      mockTx.user.create.mockResolvedValue(user);

      const res = await repo.createUserWithIdentity(identity);

      expect(mockAuthPrisma.$transaction).toHaveBeenCalled();

      expect(mockTx.user.create).toHaveBeenCalledWith({
        data: {
          email: identity.email,
          name: identity.name,
        },
      });

      expect(mockTx.userIdentity.create).toHaveBeenCalledWith({
        data: {
          provider: identity.provider,
          providerUserId: identity.providerUserId,
          userId: user.id,
        },
      });

      expect(res).toEqual(user);
    });
    it('should throw AuthEmailAlreadyExistError', async () => {
      const prismaError = makePrismaUniqueError(['email']);

      mockTx.user.create.mockRejectedValue(prismaError);

      await expect(repo.createUserWithIdentity(identity)).rejects.toThrow(
        AuthEmailAlreadyExistError,
      );

      expect(mockTx.userIdentity.create).not.toHaveBeenCalled();
    });
    it('should throw AuthIdentityAlreadyExistsError when identity already exists', async () => {
      const user = makeAuthUser();
      const prismaError = makePrismaUniqueError(['provider', 'providerUserId']);

      mockTx.user.create.mockResolvedValue(user);
      mockTx.userIdentity.create.mockRejectedValue(prismaError);

      await expect(repo.createUserWithIdentity(identity)).rejects.toThrow(
        AuthIdentityAlreadyExistsError,
      );
    });
  });
});
