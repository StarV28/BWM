import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller.js';
import { UsersService } from '../service/users.service.js';
import { UserNotFoundError } from '../domain/errors/user-not-found.error.js';
import { UserAlreadyExistsError } from '../domain/errors/user-already-exists.error.js';
import type {
  CreateUserInput,
  UpdateUserInput,
} from '../schema/user.schema.js';
import type { User } from '../../../shared/domain/user/user.type.js';

//-------------------------------------------------------------------------------------//

describe('UsersController', () => {
  let controller: UsersController;
  // let service: {
  //   findOne: jest.Mock;
  //   findAll: jest.Mock;
  //   create: jest.Mock;
  //   update: jest.Mock;
  //   delete: jest.Mock;
  // };
  type UserListResult = {
    data: User[];
    total: number;
  };

  let service: {
    findOne: jest.Mock<(id: number) => Promise<User>>;
    findAll: jest.Mock<
      (query: { page: number; limit: number }) => Promise<UserListResult>
    >;
    create: jest.Mock<(input: CreateUserInput) => Promise<User>>;
    update: jest.Mock<(id: number, input: UpdateUserInput) => Promise<User>>;
    delete: jest.Mock<(id: number) => Promise<void>>;
  };
  beforeEach(async () => {
    service = {
      findOne: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  //---FindOne------------------------------------//

  describe('findOne', () => {
    it('should return user', async () => {
      const user = {
        id: 1,
        name: 'Vlad',
        email: 'vlad@test.com',
        createdAt: new Date('2026-01-01T10:00:00.000Z'),
        updatedAt: new Date('2026-01-01T10:00:00.000Z'),
      };

      service.findOne.mockResolvedValue(user);
      const res = await controller.findOne(1);

      expect(res).toEqual(user);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
    it('should UserNotFoundError when user not found', async () => {
      service.findOne.mockRejectedValue(new UserNotFoundError());
      await expect(controller.findOne(1)).rejects.toThrow(UserNotFoundError);
    });
  });

  describe('findAll', () => {
    it('should return users', async () => {
      const users = [
        {
          id: 1,
          name: 'Vlad',
          email: 'vlad@test.com',
          createdAt: new Date('2026-01-01T10:00:00.000Z'),
          updatedAt: new Date('2026-01-01T10:00:00.000Z'),
        },
        {
          id: 2,
          name: 'Jon',
          email: 'jon@test.com',
          createdAt: new Date('2026-01-01T10:00:00.000Z'),
          updatedAt: new Date('2026-01-01T10:00:00.000Z'),
        },
      ];
      const query = {
        page: 1,
        limit: 20,
      };
      const result = {
        data: users,
        total: users.length,
      };

      service.findAll.mockResolvedValue(result);
      const res = await controller.findAll(query);

      expect(res).toEqual(result);
      expect(service.findAll).toHaveBeenCalledWith(query);
    });
  });

  describe('create', () => {
    it('should create user', async () => {
      const input: CreateUserInput = {
        name: 'Vlad',
        email: 'vlad@test.com',
      };
      const user: User = {
        id: 1,
        ...input,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.create.mockResolvedValue(user);
      const res = await controller.create(input);

      expect(res).toEqual(user);
      expect(service.create).toHaveBeenCalledWith(input);
    });

    it('should UserAlreadyExistsError when user with email exists', async () => {
      const user: CreateUserInput = {
        name: 'Vlad',
        email: 'vlad@test.com',
      };

      service.create.mockRejectedValue(new UserAlreadyExistsError());
      await expect(controller.create(user)).rejects.toThrow(
        UserAlreadyExistsError,
      );
      expect(service.create).toHaveBeenCalledWith(user);
    });
  });

  describe('update', () => {
    it('should update user', async () => {
      const id = 1;
      const input: UpdateUserInput = {
        name: 'Lola',
      };
      const updateUser = {
        id: id,
        name: 'Lola',
        email: 'vlad@test.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.update.mockResolvedValue(updateUser);
      const res = await controller.update(id, input);

      expect(updateUser).toEqual(res);
      expect(service.update).toHaveBeenCalledWith(id, input);
    });
  });

  describe('delete', () => {
    it('should delete user', async () => {
      const id = 1;

      service.delete.mockResolvedValue(undefined);
      await controller.delete(id);

      expect(service.delete).toHaveBeenCalledWith(id);
    });
  });
});
