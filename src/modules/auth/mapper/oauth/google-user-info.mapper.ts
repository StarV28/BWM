import { GoogleUserInfo } from '../../schema/auth.schema.js';
import { ExternalIdentity } from '../../domain/type/external-identity.js';

//-------------------------------------------------------------------------------------//

export function googleUserInfoMapper(data: GoogleUserInfo): ExternalIdentity {
  return {
    provider: 'google',
    providerUserId: data.sub,
    email: data.email,
    name: data.name,
  };
}
