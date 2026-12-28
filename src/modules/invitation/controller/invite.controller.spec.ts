import { Test, TestingModule } from '@nestjs/testing';
import { jest } from '@jest/globals';
import { InviteController } from './invite.controller.js';
import { InviteService } from '../service/invite.service.js';
import type { Invite } from '../domain/type/invite.type.js';

//-------------------------------------------------------------------------------------//

describe('InviteController', () => {
  let controller: InviteController;

  let service: {
    create: jest.Mock<
      (
        organizationId: number,
        createdByUserId: number,
        email: string,
        roleIds: number[],
      ) => Promise<Invite>
    >;
  };

  const mockInvite: Invite = {
    id: 1,
    organizationId: 1,
    email: 'org@test.com',
    expiresAt: new Date(),
    createdAt: new Date(),
    createdByMembershipId: 1,
    roleIds: [1, 2, 3],
  };

  beforeEach(async () => {
    service = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [InviteController],
      providers: [
        {
          provide: InviteService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<InviteController>(InviteController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createInvite', () => {
    it('should create an invitation', async () => {
      const body = {
        organizationId: 1,
        email: 'org@test.com',
        roleIds: [1, 2, 3],
      };

      const user = { userId: 1 };

      service.create.mockResolvedValue(mockInvite);

      const result = await controller.createInvite(user, body);

      expect(result).toEqual(mockInvite);
      expect(service.create).toHaveBeenCalledTimes(1);
      expect(service.create).toHaveBeenCalledWith(
        body.organizationId,
        user.userId,
        body.email,
        body.roleIds,
      );
    });
  });
});
