import { jest } from '@jest/globals';
import type { Organization } from '../domain/type/org.type.js';
import {
  Membership,
  Role,
} from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import { PrismaMembershipRoleRepo } from '../../../common/unit-of-work/transaction/prisma-membership-role.repo.js';
//-------------------------------------------------------------------------------------//

export function createOrgMockContext() {
  const mockContext = {
    organizationRepo: {
      create: jest.fn<() => Promise<Organization>>(),
    },
    membershipRepo: {
      create: jest.fn<() => Promise<Membership>>(),
    },
    roleRepo: {
      findSystemRoleByName: jest.fn<() => Promise<Role>>(),
    },
    membershipRoleRepo: {
      create: jest.fn<() => Promise<PrismaMembershipRoleRepo>>(),
    },
  };

  const mockOrg: Organization = {
    id: 1,
    name: 'OrgTest',
  };
  const mockMembership: Membership = {
    id: 1,
    userId: 1,
    organizationId: 1,
  };
  const mockRole: Role = {
    id: 1,
    name: 'ADMIN',
    scope: 'SYSTEM',
    organizationId: null,
  };

  mockContext.organizationRepo.create.mockResolvedValue(mockOrg);
  mockContext.membershipRepo.create.mockResolvedValue(mockMembership);
  mockContext.roleRepo.findSystemRoleByName.mockResolvedValue(mockRole);

  return mockContext;
}
