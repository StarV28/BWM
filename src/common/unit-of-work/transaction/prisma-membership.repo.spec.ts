import { jest } from '@jest/globals';
import type { Membership } from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import { Prisma } from '@prisma/client';
import { PrismaMembershipRepo } from './prisma-membership.repo.js';

//-------------------------------------------------------------------------------------//
describe('PrismaMembershipRepo', () => {
  let repo: PrismaMembershipRepo;

  const mockTx = {
    membership: {
      create: jest.fn<() => Promise<Membership>>(),
      findFirst: jest.fn<() => Promise<Membership | null>>(),
    },
  };
  const mockMembership = {
    id: 1,
    userId: 1,
    organizationId: 1,
  };
  const tx = mockTx as unknown as Prisma.TransactionClient;
  beforeEach(() => {
    repo = new PrismaMembershipRepo(tx);
  });
  it('should be defined', () => {
    expect(repo).toBeDefined();
  });
  describe('create', () => {
    it('should create membership', async () => {
      const userId = 1;
      const organizationId = 1;

      mockTx.membership.create.mockResolvedValue(mockMembership);

      expect(await repo.create(userId, organizationId)).toEqual(mockMembership);
      expect(mockTx.membership.create).toHaveBeenCalledWith({
        data: {
          userId,
          organizationId,
        },
      });
    });
  });
  describe('findFirst', () => {
    it('should find by User and Organization', async () => {
      mockTx.membership.findFirst.mockResolvedValue(mockMembership);

      const res = await repo.findByUserAndOrganization(1, 1);

      expect(res).toEqual(mockMembership);
      expect(mockTx.membership.findFirst).toHaveBeenCalledWith({
        where: { userId: 1, organizationId: 1 },
      });
    });
    it('should return null when membership is not found', async () => {
      mockTx.membership.findFirst.mockResolvedValue(null);

      const res = await repo.findByUserAndOrganization(1, 1);

      expect(res).toBeNull();
    });
    it('should find by email and organization', async () => {
      mockTx.membership.findFirst.mockResolvedValue(mockMembership);

      const res = await repo.findByEmailAndOrganization('org@test.com', 1);

      expect(res).toEqual(mockMembership);
      expect(mockTx.membership.findFirst).toHaveBeenCalledWith({
        where: {
          organizationId: 1,
          user: {
            email: 'org@test.com',
          },
        },
      });
    });
  });
});
