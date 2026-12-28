import { Controller, Get, Query, Redirect, Req } from '@nestjs/common';
import { GoogleOAuthService } from '../service/oauth/google-oauth.service.js';
import { AuthService } from '../service/auth.service.js';
import { AuthGuard } from '@nestjs/passport';
import { UseGuards } from '@nestjs/common';
import type { Request } from 'express';
//-------------------------------------------------------------------------------------//

@Controller('auth')
export class AuthController {
  constructor(
    private readonly googleAuthService: GoogleOAuthService,
    private readonly authService: AuthService,
  ) {}

  @Get('google')
  @Redirect()
  googleLogin() {
    return {
      url: this.googleAuthService.getAuthorizationUrl(),
    };
  }

  @Get('google/callback')
  async googleCallback(@Query('code') code: string) {
    const tokens = await this.googleAuthService.exchangeCodeForTokens(code);
    const providerUser = await this.googleAuthService.getUserInfo(
      tokens.access_token,
    );
    return this.authService.authenticateUser(providerUser);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('test')
  testAuth(@Req() req: Request) {
    return req.user;
  }
}
