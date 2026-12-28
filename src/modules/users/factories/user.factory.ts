import { User } from '../../../shared/domain/user/user.type.js';
//-------------------------------------------------------------------------------------//

export function makeUser(overrides?: Partial<User>): User {
  return {
    id: 1,
    name: 'Jon',
    email: 'jon@test.com',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}
