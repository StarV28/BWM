import { jest } from '@jest/globals';

import { AUTH_REPOSITORY } from './../repository/auth-repository.interface.js';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.js';
import { makeAuthUser } from '../factories/auth-make-user.factory.js';
import { identity } from '../factories/auth-prisma-error.factory.js';
import { JwtService } from './jwt/jwt.service.js';
//-------------------------------------------------------------------------------------//

describe('AuthService', () => {
  let service: AuthService;
  const mockAuthRepo = {
    findUserByIdentity: jest.fn<(...args: unknown[]) => Promise<unknown>>(),

    createUserWithIdentity: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  };
  const mockJwtService = {
    createToken: jest.fn<(...args: any[]) => any>(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockJwtService.createToken.mockReturnValue('test-token');
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: AUTH_REPOSITORY,
          useValue: mockAuthRepo,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  //---------------------------------------//

  describe('authenticateUser', () => {
    it('should return existing user', async () => {
      const user = makeAuthUser();

      mockAuthRepo.findUserByIdentity.mockResolvedValue(user);

      const res = await service.authenticateUser(identity);

      expect(res).toEqual({
        user,
        token: 'test-token',
      });
      expect(mockAuthRepo.findUserByIdentity).toHaveBeenCalledWith(
        'google',
        'google-123',
      );

      expect(mockJwtService.createToken).toHaveBeenCalledWith(user.id);

      expect(mockAuthRepo.createUserWithIdentity).not.toHaveBeenCalled();
    });
    it('should create user & userIdentity', async () => {
      const user = makeAuthUser();

      mockAuthRepo.findUserByIdentity.mockResolvedValue(undefined);
      mockAuthRepo.createUserWithIdentity.mockResolvedValue(user);

      const res = await service.authenticateUser(identity);

      expect(res).toEqual({
        user,
        token: 'test-token',
      });

      expect(mockAuthRepo.findUserByIdentity).toHaveBeenCalledWith(
        'google',
        'google-123',
      );

      expect(mockAuthRepo.createUserWithIdentity).toHaveBeenCalledWith(
        identity,
      );
      expect(mockJwtService.createToken).toHaveBeenCalledWith(user.id);
    });
  });
});
