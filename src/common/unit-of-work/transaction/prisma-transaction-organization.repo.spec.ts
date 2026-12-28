import { jest } from '@jest/globals';
import type { Organization } from '../../../modules/organization/domain/type/org.type.js';
import { Prisma } from '@prisma/client';
import { PrismaTransactionOrganizationRepo } from './prisma-transaction-organization.repo.js';

//-------------------------------------------------------------------------------------//
describe('PrismaTransactionOrganizationRepo', () => {
  let repo: PrismaTransactionOrganizationRepo;

  const mockTx = {
    organization: {
      create: jest.fn<() => Promise<Organization>>(),
    },
  };
  const tx = mockTx as unknown as Prisma.TransactionClient;

  beforeEach(() => {
    jest.clearAllMocks();

    repo = new PrismaTransactionOrganizationRepo(tx);
  });

  it('should be defined', () => {
    expect(repo).toBeDefined();
  });
  //---------------------------------------//
  describe('create', () => {
    it('should create organization', async () => {
      const name = 'OrgTest';
      const org = {
        id: 1,
        name: 'OrgTest',
      };

      mockTx.organization.create.mockResolvedValue(org);

      const res = await repo.create(name);

      expect(org).toEqual(res);
      expect(mockTx.organization.create).toHaveBeenCalledWith({
        data: { name },
      });
    });
  });
});
