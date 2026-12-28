import type {
  ExternalIdentity,
  OAuthProvider,
} from '../domain/type/external-identity.js';
import { User } from '../../../shared/domain/user/user.type.js';
//-------------------------------------------------------------------------------------//
export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export interface AuthRepository {
  //---------------------------------------//

  findUserByIdentity(
    provider: OAuthProvider,
    providerUserId: string,
  ): Promise<User | undefined>;
  //---------------------------------------//

  createUserWithIdentity(identity: ExternalIdentity): Promise<User>;
}
