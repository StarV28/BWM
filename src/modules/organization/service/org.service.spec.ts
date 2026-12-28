import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { OrgService } from './org.service.js';
import { ORGANIZATION_REPOSITORY } from '../org.constants.js';
import { UNIT_OF_WORK } from '../../../common/unit-of-work/unit-of-work.constans.js';
import { OrganizationNotFoundError } from '../domain/error/organization-not-found.error.js';
import { Organization } from '../domain/type/org.type.js';
import { createOrgMockContext } from '../__test__/helpers.js';
//-------------------------------------------------------------------------------------//

describe('OrgService', () => {
  let service: OrgService;
  const mockRepo = {
    findOrgForUser: jest.fn<() => Promise<Organization | null>>(),
  };
  const mockUow = {
    execute:
      jest.fn<
        (
          callback: (context: typeof mockContext) => Promise<Organization>,
        ) => Promise<Organization>
      >(),
  };
  let mockContext: ReturnType<typeof createOrgMockContext>;
  const mockOrg = {
    id: 1,
    name: 'OrgTest',
  };
  //---------------------------------------//

  beforeEach(async () => {
    mockContext = createOrgMockContext();

    mockRepo.findOrgForUser.mockReset();
    mockUow.execute.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrgService,
        {
          provide: UNIT_OF_WORK,
          useValue: mockUow,
        },
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<OrgService>(OrgService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  //---------------------------------------//
  describe('createOrg', () => {
    it('should create organization', async () => {
      mockUow.execute.mockResolvedValue(mockOrg);
      const res = await service.createOrg(1, 'OrgTest');

      expect(res).toEqual(mockOrg);
    });
    it('should callback in create organization', async () => {
      mockUow.execute.mockImplementation(
        async (
          callback: (context: typeof mockContext) => Promise<Organization>,
        ) => {
          return callback(mockContext);
        },
      );

      await service.createOrg(1, 'OrgTest');

      expect(mockContext.organizationRepo.create).toHaveBeenCalledWith(
        'OrgTest',
      );

      expect(mockContext.membershipRepo.create).toHaveBeenCalledWith(1, 1);

      expect(mockContext.roleRepo.findSystemRoleByName).toHaveBeenCalledWith(
        'ADMIN',
      );
      expect(mockContext.membershipRoleRepo.create).toHaveBeenCalledWith(1, 1);
    });
    it('should be thrown if callback is called error', async () => {
      mockUow.execute.mockImplementation(
        async (
          callback: (context: typeof mockContext) => Promise<Organization>,
        ) => {
          return callback(mockContext);
        },
      );

      mockContext.membershipRoleRepo.create.mockRejectedValue(
        new Error('Error db'),
      );

      await expect(service.createOrg(1, 'OrgTest')).rejects.toThrow('Error db');
    });
  });
  //---------------------------------------//
  describe('findOrganizationForUser', () => {
    it('should return organization when it exist', async () => {
      mockRepo.findOrgForUser.mockResolvedValue(mockOrg);
      const res = await service.getOrgForUser(1, 123);

      expect(res).toEqual(mockOrg);
      expect(mockRepo.findOrgForUser).toHaveBeenCalledWith(1, 123);
    });
    it('should throw OrganizationNotFoundError when organization does not exist', async () => {
      mockRepo.findOrgForUser.mockResolvedValue(null);

      await expect(service.getOrgForUser(1, 123)).rejects.toThrow(
        OrganizationNotFoundError,
      );
      expect(mockRepo.findOrgForUser).toHaveBeenCalledWith(1, 123);
    });
  });
});
