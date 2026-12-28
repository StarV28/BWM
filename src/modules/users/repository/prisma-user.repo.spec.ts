import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { PrismaUserRepository } from './prisma-user.repo.js';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { makePrismaUser } from '../factories/prisma-user.factory.js';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library.js';
import { UserNotFoundError } from '../domain/errors/user-not-found.error.js';
import { UserAlreadyExistsError } from '../domain/errors/user-already-exists.error.js';
import { UserMapper } from '../mappers/user.mapper.js';

//-------------------------------------------------------------------------------------//
describe('UserRepository', () => {
  let repo: PrismaUserRepository;
  const mockPrisma = {
    user: {
      findUnique:
        jest.fn<() => Promise<ReturnType<typeof makePrismaUser> | null>>(),
      findMany: jest.fn<() => Promise<ReturnType<typeof makePrismaUser>[]>>(),
      create: jest.fn<() => Promise<ReturnType<typeof makePrismaUser>>>(),
      update: jest.fn<() => Promise<ReturnType<typeof makePrismaUser>>>(),
      delete: jest.fn<() => Promise<void>>(),
      count: jest.fn<() => Promise<number>>(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaUserRepository,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    repo = module.get<PrismaUserRepository>(PrismaUserRepository);
  });

  it('should be defined', () => {
    expect(repo).toBeDefined();
  });
  //---------------------------------------//

  describe('findOne', () => {
    it('should findOne user', async () => {
      const user = makePrismaUser();
      mockPrisma.user.findUnique.mockResolvedValue(user);

      const res = await repo.findOne(1);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });
      expect(user).toEqual(res);
    });
    it('should return undefined when user does not exist', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      const res = await repo.findOne(9999);

      expect(res).toBeUndefined();
    });
    it('should throw UserNotFoundError when prisma record not found', async () => {
      const prismaError = new PrismaClientKnownRequestError(
        'Record not found',
        {
          code: 'P2025',
          clientVersion: '6.0.0',
        },
      );

      mockPrisma.user.findUnique.mockRejectedValue(prismaError);
      await expect(repo.findOne(1)).rejects.toThrow(UserNotFoundError);
    });
  });
  //---------------------------------------//

  describe('findAll', () => {
    it('should find all user', async () => {
      const query = {
        page: 1,
        limit: 20,
      };
      const prismaUsers = [makePrismaUser()];

      mockPrisma.user.findMany.mockResolvedValue(prismaUsers);
      mockPrisma.user.count.mockResolvedValue(1);

      const res = await repo.findAll(query);

      expect(res).toEqual({
        data: prismaUsers.map((u) => UserMapper.toDomain(u)),
        total: 1,
      });
      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 20,
      });
      expect(mockPrisma.user.count).toHaveBeenCalledWith();
    });

    it('should return empty array when no user found', async () => {
      const query = {
        page: 1,
        limit: 20,
      };

      mockPrisma.user.findMany.mockResolvedValue([]);
      mockPrisma.user.count.mockResolvedValue(0);

      const res = await repo.findAll(query);

      expect(res).toEqual({
        data: [],
        total: 0,
      });

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 20,
      });

      expect(mockPrisma.user.count).toHaveBeenCalledWith();
    });
  });
  //---------------------------------------//

  describe('findByEmail', () => {
    it('findByEmail', async () => {
      const email = 'vlad@test.com';
      const user = makePrismaUser();

      mockPrisma.user.findUnique.mockResolvedValue(user);
      const res = await repo.findByEmail(email);

      expect(res).toMatchObject(user);
      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email },
      });
    });
  });
  //---------------------------------------//

  describe('create', () => {
    it('should create user', async () => {
      const data = {
        name: 'Jon',
        email: 'jon@test.com',
      };
      const user = makePrismaUser();

      mockPrisma.user.create.mockResolvedValue(user);
      const res = await repo.create(data);

      expect(res).toEqual(user);
      expect(mockPrisma.user.create).toHaveBeenCalledWith({ data });
    });
    it('should throw UserAlreadyExistsError when email already exists', async () => {
      const prismaError = new PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '6.0.0',
        },
      );
      mockPrisma.user.create.mockRejectedValue(prismaError);
      await expect(
        repo.create({
          name: 'Jon',
          email: 'jon@test.com',
        }),
      ).rejects.toThrow(UserAlreadyExistsError);
    });
  });
  //---------------------------------------//

  describe('update', () => {
    it('should update user', async () => {
      const id = 1;
      const data = {
        name: 'Test',
      };
      const user = makePrismaUser({ name: 'Test' });

      mockPrisma.user.update.mockResolvedValue(user);
      const res = await repo.update(id, data);

      expect(res).toEqual(user);
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id },
        data,
      });
    });
  });
  //---------------------------------------//

  describe('delete', () => {
    it('delete user', async () => {
      const user = makePrismaUser();
      const id = user.id;

      mockPrisma.user.delete.mockResolvedValue(undefined);

      await expect(repo.delete(id)).resolves.toBeUndefined();
      expect(mockPrisma.user.delete).toHaveBeenCalledWith({ where: { id } });
    });
  });
});
