import { jest } from '@jest/globals';
import type {
  MembershipRole,
  PrismaRoleData,
} from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import { Prisma } from '@prisma/client';
import { PrismaMembershipRoleRepo } from './prisma-membership-role.repo.js';

//-------------------------------------------------------------------------------------//
describe('PrismaTransactionOrganizationRepo', () => {
  let repo: PrismaMembershipRoleRepo;

  const mockTx = {
    membershipRole: {
      create: jest.fn<() => Promise<MembershipRole>>(),
      findMany: jest.fn<() => Promise<{ role: PrismaRoleData }[]>>(),
    },
  };
  const tx = mockTx as unknown as Prisma.TransactionClient;

  beforeEach(() => {
    jest.clearAllMocks();

    repo = new PrismaMembershipRoleRepo(tx);
  });

  it('should be defined', () => {
    expect(repo).toBeDefined();
  });
  //---------------------------------------//
  describe('create', () => {
    it('should create membership role', async () => {
      const membershipId = 1;
      const roleId = 1;

      const membershipRole = {
        id: 1,
        membershipId: 1,
        roleId: 1,
      };

      mockTx.membershipRole.create.mockResolvedValue(membershipRole);

      const res = await repo.create(membershipId, roleId);

      expect(membershipRole).toEqual(res);
      expect(mockTx.membershipRole.create).toHaveBeenCalledWith({
        data: { membershipId, roleId },
      });
    });
  });
  describe('findRolesByMembershipId', () => {
    it('should find role by membership id', async () => {
      const mockRoles: { role: PrismaRoleData }[] = [
        {
          role: {
            id: 3,
            name: 'MANAGER',
            scope: 'SYSTEM',
            organizationId: null,
          },
        },
        {
          role: {
            id: 2,
            name: 'OWNER',
            scope: 'SYSTEM',
            organizationId: null,
          },
        },
      ];

      mockTx.membershipRole.findMany.mockResolvedValue(mockRoles);

      const res = await repo.findRolesByMembershipId(1);

      expect(res).toEqual(mockRoles.map((item) => item.role));
      expect(mockTx.membershipRole.findMany).toHaveBeenCalledWith({
        where: { membershipId: 1 },
        include: { role: true },
      });
    });
  });
});
