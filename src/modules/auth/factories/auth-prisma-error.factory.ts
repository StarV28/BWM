import { ExternalIdentity } from '../domain/type/external-identity.js';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library.js';
//-------------------------------------------------------------------------------------//

export const identity: ExternalIdentity = {
  provider: 'google',
  providerUserId: 'google-123',
  email: 'test@example.com',
  name: 'Test User',
};

export function makePrismaUniqueError(target: string[]) {
  return new PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: '6.0.0',
    meta: {
      target,
    },
  });
}
