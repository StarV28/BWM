import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { USER_REPOSITORY } from '../users.constants.js';
import { FakeUserRepository } from '../testing/fake-user-repository.js';
import { LoggerService } from '../../../common/logger/logger.service.js';
import { makeUser } from '../factories/user.factory.js';
import { UserNotFoundError } from '../domain/errors/user-not-found.error.js';
import { UserAlreadyExistsError } from '../domain/errors/user-already-exists.error.js';

//-------------------------------------------------------------------------------------//

describe('UsersService', () => {
  let service: UsersService;
  let repo: FakeUserRepository;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: USER_REPOSITORY,
          useClass: FakeUserRepository,
        },
        {
          provide: LoggerService,
          useValue: {
            log: jest.fn(),
            error: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repo = module.get<FakeUserRepository>(USER_REPOSITORY);
  });
  //-----Create tests----------------------------------//
  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  //-----FindOne user----------------------------------//
  describe('findOne', () => {
    it('should return user when user exists', async () => {
      const user = makeUser();
      repo.add(user);

      const result = await service.findOne(user.id);
      expect(result).toEqual(user);
    });

    it('should throw UserNotFoundError when user does not exist', async () => {
      await expect(service.findOne(9999)).rejects.toThrow(UserNotFoundError);
    });
  });
  //-------FindAll users--------------------------------//
  describe('findAll', () => {
    it('should return pagination users', async () => {
      const query = {
        page: 1,
        limit: 20,
      };
      const result = {
        data: [makeUser()],
        total: 1,
      };

      const user = makeUser();
      repo.add(user);

      const users = await service.findAll(query);

      expect(users).toEqual(result);
    });
  });

  //-----Create user----------------------------------//
  describe('create', () => {
    it('should create user', async () => {
      const user = await service.create({
        name: 'jon',
        email: 'jon@test.com',
      });

      expect(user).toMatchObject({
        name: 'jon',
        email: 'jon@test.com',
      });

      expect(user.id).toBeDefined();
    });

    it('should throw UserAlreadyExistsError when user already exists', async () => {
      const user = makeUser();
      repo.add(user);

      await expect(
        service.create({
          name: 'Jon',
          email: 'jon@test.com',
        }),
      ).rejects.toThrow(UserAlreadyExistsError);
    });
  });
  //---Update------------------------------------//

  describe('update', () => {
    it('should update user', async () => {
      const user = makeUser();
      repo.add(user);

      const changeUserName = { name: 'Lola' };
      const userChange = await service.update(user.id, changeUserName);

      expect(userChange).toMatchObject({
        name: 'Lola',
        email: 'jon@test.com',
      });

      expect(userChange.id).toBe(user.id);
    });
  });
  //---Delete------------------------------------//

  describe('delete', () => {
    it('should delete user', async () => {
      const user = makeUser();
      repo.add(user);

      await service.delete(user.id);

      const userDelete = await repo.findOne(user.id);

      expect(userDelete).toBeUndefined();
    });
  });
});
