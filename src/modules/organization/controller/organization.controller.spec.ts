import { jest } from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { OrganizationController } from './organization.controller.js';
import { OrgService } from '../service/org.service.js';

//-------------------------------------------------------------------------------------//

describe('OrganizationController', () => {
  let controller: OrganizationController;
  let service: {
    createOrg: jest.Mock<(userId: number, name: string) => Promise<typeof org>>;

    getOrgForUser: jest.Mock<
      (userId: number, orgId: number) => Promise<typeof org>
    >;
  };
  const user = { userId: 1 };
  const org = {
    id: 1,
    name: 'OrgTest',
  };

  beforeEach(async () => {
    service = {
      createOrg: jest.fn(),
      getOrgForUser: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrganizationController],
      providers: [
        {
          provide: OrgService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<OrganizationController>(OrganizationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
  //---------------------------------------//
  describe('organizationCreate', () => {
    it('should create organization', async () => {
      const body = { name: 'OrgTest' };

      service.createOrg.mockResolvedValue(org);
      const res = await controller.createOrg(user, body);

      expect(res).toEqual(org);
      expect(service.createOrg).toHaveBeenCalledWith(user.userId, body.name);
    });
  });
  describe('findOrganization', () => {
    it('should find organization for user', async () => {
      const id = 1;

      service.getOrgForUser.mockResolvedValue(org);
      const res = await controller.findOrg(user, id);

      expect(res).toEqual(org);
      expect(service.getOrgForUser).toHaveBeenCalledWith(user.userId, id);
    });
  });
});
