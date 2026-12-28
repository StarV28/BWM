import { SystemRole } from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import { jest } from '@jest/globals';
import { Prisma } from '@prisma/client';
import { PrismaRoleRepo } from './prisma-role.repo.js';

//-------------------------------------------------------------------------------------//
describe('PrismaRoleRepo', () => {
  let repo: PrismaRoleRepo;

  const mockTx = {
    role: {
      findFirstOrThrow: jest.fn<() => Promise<SystemRole>>(),
    },
  };
  const tx = mockTx as unknown as Prisma.TransactionClient;

  beforeEach(() => {
    repo = new PrismaRoleRepo(tx);
  });
  it('should be defined', () => {
    expect(repo).toBeDefined();
  });

  describe('findSystemRoleByName', () => {
    it('should find system role by name ', async () => {
      const systemRoleName = 'ADMIN';
      const systemRole: SystemRole = {
        id: 1,
        name: 'ADMIN',
        scope: 'SYSTEM',
        organizationId: null,
      };

      mockTx.role.findFirstOrThrow.mockResolvedValue(systemRole);

      const res = await repo.findSystemRoleByName(systemRoleName);

      expect(systemRole).toEqual(res);
      expect(mockTx.role.findFirstOrThrow).toHaveBeenCalledWith({
        where: {
          name: systemRoleName,
          scope: 'SYSTEM',
        },
      });
    });
  });
});
