import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { GoogleOAuthService } from './google-oauth.service.js';
import { ConfigService } from '@nestjs/config';
import { ExternalAuthenticationError } from '../../domain/error/external-authentication.error.js';
import { ExternalUserInfoError } from '../../domain/error/external-user-info.error.js';
import { ExternalUserInfoValidationError } from '../../domain/error/external-user-info-validate.error.js';

//-------------------------------------------------------------------------------------//

describe('GoogleOAuthService', () => {
  let service: GoogleOAuthService;
  const fetchMock = jest.spyOn(global, 'fetch');
  const googleDataMap = new Map([
    ['GOOGLE_CLIENT_ID', '123'],
    ['GOOGLE_CLIENT_SECRET', 'Hello_World'],
    ['GOOGLE_CALLBACK_URL', 'http://localhost:3000/auth/google/callback'],
  ]);
  const accessToken = 'access-token';

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GoogleOAuthService,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest
              .fn()
              .mockImplementation((key: string): string | undefined => {
                return googleDataMap.get(key);
              }),
          },
        },
      ],
    }).compile();

    service = module.get<GoogleOAuthService>(GoogleOAuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  //---------------------------------------//
  describe('getAuthorizationUrl', () => {
    it('should get authorization Url', () => {
      const url = service.getAuthorizationUrl();
      const parsedUrl = new URL(url);

      expect(parsedUrl.searchParams.get('client_id')).toBe('123');
      expect(parsedUrl.searchParams.get('redirect_uri')).toBe(
        'http://localhost:3000/auth/google/callback',
      );
      expect(parsedUrl.searchParams.get('response_type')).toBe('code');
      expect(parsedUrl.searchParams.get('scope')).toBe('openid email profile');
    });
  });
  describe('exchangeCodeForTokens', () => {
    it('should exchange google token', async () => {
      const fakeResponse = {
        ok: true,
        json: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          access_token: 'access-token',
          refresh_token: 'refresh-token',
          expires_in: 3600,
          token_type: 'Bearer',
          scope: 'openid email profile',
          id_token: 'test-id-token',
        }),
      } as unknown as Response;

      fetchMock.mockResolvedValue(fakeResponse);

      const res = await service.exchangeCodeForTokens('test_code');

      const fetchOptions = fetchMock.mock.calls[0][1];

      expect(res.access_token).toBe(accessToken);

      expect(fetchMock.mock.calls[0][0]).toBe(
        'https://oauth2.googleapis.com/token',
      );

      expect(fetchOptions?.method).toBe('POST');

      expect(fetchOptions?.headers).toEqual({
        'Content-Type': 'application/x-www-form-urlencoded',
      });
      expect(fetchOptions?.body).toBeInstanceOf(URLSearchParams);
      if (fetchOptions?.body instanceof URLSearchParams) {
        expect(fetchOptions.body.get('code')).toBe('test_code');
        expect(fetchOptions.body.get('client_id')).toBe('123');
        expect(fetchOptions.body.get('client_secret')).toBe('Hello_World');
        expect(fetchOptions.body.get('redirect_uri')).toBe(
          'http://localhost:3000/auth/google/callback',
        );
        expect(fetchOptions.body.get('grant_type')).toBe('authorization_code');
      }
    });
  });
  //---------------------------------------//
  describe('exchangeCodeForTokens - error', () => {
    it('should throw ExternalAuthenticationError when Google rejects request', async () => {
      const fakeResponse = {
        ok: false,
        text: jest
          .fn<() => Promise<string>>()
          .mockResolvedValue('invalid_grant'),
      };
      fetchMock.mockResolvedValue(fakeResponse as unknown as Response);

      await expect(service.exchangeCodeForTokens('test_code')).rejects.toThrow(
        ExternalAuthenticationError,
      );
    });
  });
  //---------------------------------------//
  describe('getUserInfo', () => {
    it('should get user information', async () => {
      const fakeResponse = {
        ok: true,
        json: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          sub: 'google-user-id',
          email: 'test@gmail.com',
          email_verified: true,
          name: 'Test User',
          given_name: 'Test',
          family_name: 'User',
          picture: 'https://example.com/photo.jpg',
        }),
      } as unknown as Response;
      const fakeUser = {
        provider: 'google',
        providerUserId: 'google-user-id',
        email: 'test@gmail.com',
        name: 'Test User',
      };

      fetchMock.mockResolvedValue(fakeResponse);

      const res = await service.getUserInfo(accessToken);

      expect(fetchMock.mock.calls[0][0]).toBe(
        'https://openidconnect.googleapis.com/v1/userinfo',
      );

      const fetchOption = fetchMock.mock.calls[0][1];

      expect(fetchOption?.headers).toEqual({
        Authorization: 'Bearer access-token',
      });

      expect(res).toEqual(fakeUser);
    });
  });
  //---------------------------------------//
  describe('getUserInfo - error', () => {
    it('should throw ExternalUserInfoError when Google rejects request', async () => {
      const fakeResponse = {
        ok: false,
        text: jest
          .fn<() => Promise<string>>()
          .mockResolvedValue('external_user_info_error'),
      };

      fetchMock.mockResolvedValue(fakeResponse as unknown as Response);

      await expect(service.getUserInfo(accessToken)).rejects.toThrow(
        ExternalUserInfoError,
      );
    });
    it('should throw ExternalUserInfoValidationError when Google returns invalid payload', async () => {
      const fakeResponse = {
        ok: true,
        json: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          sub: 'google-user-id',
          email: 'test@gmail.com',
          email_verified: true,
          picture: 'https://example.com/photo.jpg',
        }),
      } as unknown as Response;

      fetchMock.mockResolvedValue(fakeResponse);

      await expect(service.getUserInfo(accessToken)).rejects.toThrow(
        ExternalUserInfoValidationError,
      );
    });
  });
});
