import { jest } from '@jest/globals';
import { Prisma } from '@prisma/client';
import { InvitationRepo } from './invite.repo.js';
import type { InvitePrisma } from '../domain/type/invite.type.js';
import type { Role } from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';

//-------------------------------------------------------------------------------------//
describe('InviteRepository', () => {
  let repo: InvitationRepo;

  const mockTx = {
    invitation: {
      findFirst: jest.fn<() => Promise<InvitePrisma | null>>(),
      create: jest.fn<() => Promise<InvitePrisma>>(),
    },
    role: {
      findMany: jest.fn<() => Promise<Role[]>>(),
    },
  };
  const tx = mockTx as unknown as Prisma.TransactionClient;
  const mockInvite = {
    id: 1,
    organizationId: 2,
    email: 'org@test.com',
    tokenHash: 'token-hash',
    expiresAt: new Date(),
    createdAt: new Date(),
    createdByMembershipId: 1,
    invitationRoles: [{ roleId: 1 }],
  };
  const mockResponseInvite = {
    id: 1,
    organizationId: 2,
    email: 'org@test.com',
    expiresAt: mockInvite.expiresAt,
    createdAt: mockInvite.createdAt,
    createdByMembershipId: 1,
    roleIds: [1],
  };

  beforeEach(() => {
    jest.clearAllMocks();

    repo = new InvitationRepo(tx);
  });
  it('should be defined', () => {
    expect(repo).toBeDefined();
  });
  //---------------------------------------//
  describe('findActiveInviteByEmailAndOrgId', () => {
    it('should find active invitation by email and organization id', async () => {
      mockTx.invitation.findFirst.mockResolvedValue(mockInvite);

      const res = await repo.findActiveInviteByEmailAndOrgId('org@test.com', 2);

      expect(res).toEqual({
        id: 1,
        organizationId: 2,
        email: 'org@test.com',
        expiresAt: mockInvite.expiresAt,
        createdAt: mockInvite.createdAt,
        createdByMembershipId: 1,
        roleIds: [1],
      });
      expect(mockTx.invitation.findFirst).toHaveBeenCalledWith({
        where: {
          organizationId: 2,
          email: 'org@test.com',
          expiresAt: {
            gt: expect.any(Date) as Date,
          },
        },
        include: {
          invitationRoles: true,
        },
      });
    });
    it('should return null when no active invitation exists', async () => {
      mockTx.invitation.findFirst.mockResolvedValue(null);

      const res = await repo.findActiveInviteByEmailAndOrgId(
        'org@test.com',
        222,
      );

      expect(res).toBeNull();
    });
  });
  describe('create', () => {
    it('should create invitation', async () => {
      mockTx.invitation.create.mockResolvedValue(mockInvite);

      const res = await repo.create(
        2,
        'org@test.com',
        'token-hash',
        mockInvite.expiresAt,
        1,
        [1],
      );

      expect(res).toEqual(mockResponseInvite);
      expect(mockTx.invitation.create).toHaveBeenCalledWith({
        data: {
          organizationId: 2,
          email: 'org@test.com',
          expiresAt: mockInvite.expiresAt,
          createdByMembershipId: 1,
          tokenHash: 'token-hash',
          invitationRoles: {
            create: [{ roleId: 1 }],
          },
        },
        include: {
          invitationRoles: true,
        },
      });
    });
  });
  describe('findRoleByIds', () => {
    it('should find role by id', async () => {
      const mockRoleIds = [1, 2, 3];
      const mockRole: Role[] = [
        {
          id: 1,
          organizationId: 2,
          name: 'TEST_MANAGER',
          scope: 'ORGANIZATION',
        },
      ];
      mockTx.role.findMany.mockResolvedValue(mockRole);

      const res = await repo.findRoleByIds(mockRoleIds);

      expect(res).toEqual(mockRole);
      expect(mockTx.role.findMany).toHaveBeenCalledWith({
        where: {
          id: {
            in: mockRoleIds,
          },
        },
      });
    });
  });
});
