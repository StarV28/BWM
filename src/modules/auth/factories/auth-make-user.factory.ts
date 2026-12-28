import { User } from '../../../shared/domain/user/user.type.js';

//-------------------------------------------------------------------------------------//
export function makeAuthUser(): User {
  return {
    id: 1,
    name: 'Jon',
    email: 'jon@test.com',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}
