import { jest } from '@jest/globals';
import { Invite, ResCreateInvitation } from '../domain/type/invite.type.js';
import {
  Membership,
  Role,
} from '../../../shared/domain//unit-of-work/unit-of-wor.type.js';

//-------------------------------------------------------------------------------------//

export function createInviteMockContext() {
  const mockContext = {
    membershipRepo: {
      findByUserAndOrganization: jest.fn<() => Promise<Membership | null>>(),
      findByEmailAndOrganization: jest.fn<() => Promise<Membership | null>>(),
    },
    membershipRoleRepo: {
      findRolesByMembershipId: jest.fn<() => Promise<Role[]>>(),
    },
    inviteRepo: {
      findActiveInviteByEmailAndOrgId: jest.fn<() => Promise<Invite | null>>(),
      create: jest.fn<() => Promise<ResCreateInvitation>>(),
      findRoleByIds: jest.fn<() => Promise<Role[]>>(),
    },
  };

  const mockMembership: Membership = {
    id: 1,
    userId: 1,
    organizationId: 1,
  };
  const mockRoles: Role[] = [
    {
      id: 1,
      name: 'ADMIN',
      scope: 'SYSTEM',
      organizationId: null,
    },
    {
      id: 2,
      name: 'MANAGER',
      scope: 'SYSTEM',
      organizationId: null,
    },
    {
      id: 3,
      name: 'LOSER',
      scope: 'ORGANIZATION',
      organizationId: 1,
    },
  ];
  const mockResCreateInvite: ResCreateInvitation = {
    inviteUrl: 'abc123',
  };

  mockContext.membershipRepo.findByEmailAndOrganization.mockResolvedValue(null);
  mockContext.membershipRepo.findByUserAndOrganization.mockResolvedValue(
    mockMembership,
  );
  mockContext.membershipRoleRepo.findRolesByMembershipId.mockResolvedValue(
    mockRoles,
  );
  mockContext.inviteRepo.findActiveInviteByEmailAndOrgId.mockResolvedValue(
    null,
  );
  mockContext.inviteRepo.findRoleByIds.mockResolvedValue(mockRoles);
  mockContext.inviteRepo.create.mockResolvedValue(mockResCreateInvite);

  return mockContext;
}
