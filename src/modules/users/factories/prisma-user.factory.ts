import { User as PrismaUser } from '@prisma/client';

//-------------------------------------------------------------------------------------//

export function makePrismaUser(override?: Partial<PrismaUser>): PrismaUser {
  return {
    id: 1,
    name: 'Jon',
    email: 'jon@test.com',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...override,
  };
}
