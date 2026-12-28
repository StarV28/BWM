import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { PrismaOrgRepo } from './prisma-org.repo.js';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import type { Organization } from '../domain/type/org.type.js';

//-------------------------------------------------------------------------------------//
describe('OrganizationRepository', () => {
  let repo: PrismaOrgRepo;
  const mockPrisma = {
    organization: {
      findFirst: jest.fn<() => Promise<Organization | null>>(),
    },
  };
  const userId = 1;
  const orgId = 1;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaOrgRepo,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    repo = module.get<PrismaOrgRepo>(PrismaOrgRepo);
  });

  it('should be defined', () => {
    expect(repo).toBeDefined();
  });
  //---------------------------------------//
  describe('findOrgForUser', () => {
    it('should find organization for user', async () => {
      const organization = {
        id: 1,
        name: 'OrgTest',
      };

      mockPrisma.organization.findFirst.mockResolvedValue(organization);
      const res = await repo.findOrgForUser(userId, orgId);

      expect(organization).toEqual(res);
      expect(mockPrisma.organization.findFirst).toHaveBeenCalledWith({
        where: {
          id: orgId,
          memberships: {
            some: {
              userId,
            },
          },
        },
      });
    });
    it('should return null when organization does not exist', async () => {
      mockPrisma.organization.findFirst.mockResolvedValue(null);

      const res = await repo.findOrgForUser(userId, orgId);

      expect(res).toBeNull();
    });
  });
});
