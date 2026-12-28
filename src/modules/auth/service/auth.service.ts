import { Injectable, Inject } from '@nestjs/common';
import { AUTH_REPOSITORY } from '../repository/auth-repository.interface.js';
import type { AuthRepository } from '../repository/auth-repository.interface.js';
import type { ExternalIdentity } from '../domain/type/external-identity.js';
import { JwtService } from './jwt/jwt.service.js';
import type { AuthenticationResult } from '../domain/type/authentication-result.type.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly repo: AuthRepository,
    private readonly jwt: JwtService,
  ) {}

  //---------------------------------------//
  async authenticateUser(
    identity: ExternalIdentity,
  ): Promise<AuthenticationResult> {
    let user = await this.repo.findUserByIdentity(
      identity.provider,
      identity.providerUserId,
    );

    if (!user) {
      user = await this.repo.createUserWithIdentity(identity);
    }

    const token = this.jwt.createToken(user.id);

    return {
      user,
      token,
    };
  }
}
