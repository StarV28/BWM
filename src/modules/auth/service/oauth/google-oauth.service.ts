import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  GoogleTokenResponse,
  googleTokenResponseSchema,
  googleUserInfoSchema,
} from '../../schema/auth.schema.js';
import { ExternalAuthenticationError } from '../../domain/error/external-authentication.error.js';
import { googleUserInfoMapper } from '../../mapper/oauth/google-user-info.mapper.js';
import type { ExternalIdentity } from '../../domain/type/external-identity.js';
import { ExternalUserInfoError } from '../../domain/error/external-user-info.error.js';
import { ZodError } from 'zod';
import { ExternalUserInfoValidationError } from '../../domain/error/external-user-info-validate.error.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class GoogleOAuthService {
  constructor(private readonly configService: ConfigService) {}

  get clientId(): string {
    return this.configService.getOrThrow<string>('GOOGLE_CLIENT_ID');
  }

  get clientSecret(): string {
    return this.configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET');
  }

  get callbackUrl(): string {
    return this.configService.getOrThrow<string>('GOOGLE_CALLBACK_URL');
  }

  getAuthorizationUrl(): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string): Promise<GoogleTokenResponse> {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.callbackUrl,
        grant_type: 'authorization_code',
      }),
    });

    if (!response.ok) {
      throw new ExternalAuthenticationError();
    }

    const data = googleTokenResponseSchema.parse(await response.json());
    return data;
  }

  async getUserInfo(accessToken: string): Promise<ExternalIdentity> {
    const response = await fetch(
      'https://openidconnect.googleapis.com/v1/userinfo',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    if (!response.ok) {
      throw new ExternalUserInfoError();
    }
    try {
      const data = googleUserInfoSchema.parse(await response.json());

      return googleUserInfoMapper(data);
    } catch (err) {
      if (err instanceof ZodError) {
        throw new ExternalUserInfoValidationError();
      }

      throw err;
    }
  }
}
