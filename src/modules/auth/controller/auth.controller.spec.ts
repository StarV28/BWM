import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { GoogleOAuthService } from '../service/oauth/google-oauth.service.js';
import { AuthService } from '../service/auth.service.js';

//-------------------------------------------------------------------------------------//

describe('AuthController', () => {
  let controller: AuthController;
  const mockGoogleAuthService = {
    getAuthorizationUrl: jest.fn<() => string>(),
    exchangeCodeForTokens:
      jest.fn<(code: string) => Promise<{ access_token: string }>>(),
    getUserInfo:
      jest.fn<(accessToken: string) => Promise<Record<string, unknown>>>(),
  };
  const mockAuthService = {
    authenticateUser:
      jest.fn<(user: Record<string, unknown>) => Promise<unknown>>(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: GoogleOAuthService,
          useValue: mockGoogleAuthService,
        },
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
  //---------------------------------------//
  describe('googleLogin', () => {
    it('should return Google authorization URL', () => {
      const url = 'https://accounts.google.com/o/oauth2/v2/auth?...';

      mockGoogleAuthService.getAuthorizationUrl.mockReturnValue(url);

      const res = controller.googleLogin();

      expect(mockGoogleAuthService.getAuthorizationUrl).toHaveBeenCalled();
      expect(res).toEqual({
        url,
      });
    });
  });
  //---------------------------------------//
  describe('googleCallback', () => {
    it('should exchange code, get user info and authenticate user', async () => {
      const code = '123';
      const token = {
        access_token: 'access-token-test',
      };
      const providerUser = {
        sub: '123',
        name: 'Test',
        given_name: 'Test',
        family_name: 'Test Test',
        picture: 'https://google/picture/user',
        email: 'test@mail.com',
        email_verified: true,
      };
      const user = {
        name: 'Test',
        email: 'test@mail.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = {
        user,
        token: 'en122345rt',
      };

      mockGoogleAuthService.exchangeCodeForTokens.mockResolvedValue(token);

      mockGoogleAuthService.getUserInfo.mockResolvedValue(providerUser);

      mockAuthService.authenticateUser.mockResolvedValue(result);

      const res = await controller.googleCallback(code);

      expect(mockGoogleAuthService.exchangeCodeForTokens).toHaveBeenCalledWith(
        code,
      );

      expect(mockGoogleAuthService.getUserInfo).toHaveBeenCalledWith(
        token.access_token,
      );

      expect(mockAuthService.authenticateUser).toHaveBeenCalledWith(
        providerUser,
      );

      expect(res).toEqual(result);
    });
  });
});
