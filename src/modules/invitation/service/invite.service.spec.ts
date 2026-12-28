import { Test, TestingModule } from '@nestjs/testing';
import { jest } from '@jest/globals';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { InviteService } from './invite.service.js';
import { UNIT_OF_WORK } from '../../../common/unit-of-work/unit-of-work.constans.js';
import { createInviteMockContext } from '../__test__/helper.js';
import {
  ResCreateInvitation,
  ResValidInvite,
} from '../domain/type/invite.type.js';
import { MembershipNotFoundError } from '../domain/error/membership-not-found.error.js';
import { InvitationPermissionDeniedError } from '../domain/error/invitation-permission-denied.error.js';
import { MembershipExistsError } from '../domain/error/membership-exists.error.js';
import { InvitationsExistsError } from '../domain/error/invitation-exists.error.js';
import { InvitationRolesInvalidError } from '../domain/error/invitation-role-invalid.error.js';
import { InviteQueryRepo } from '../repository/queryRepo/invite-query.repo.js';
import { InvitationInvalidError } from '../domain/error/invitation-invalid.error.js';
import { InvitationExpiredError } from '../domain/error/invitation-expired.error.js';

//-------------------------------------------------------------------------------------//

describe('InviteService', () => {
  let service: InviteService;
  let mockContext: ReturnType<typeof createInviteMockContext>;
  const mockUow = {
    execute:
      jest.fn<
        (
          callback: (
            context: typeof mockContext,
          ) => Promise<ResCreateInvitation>,
        ) => Promise<ResCreateInvitation>
      >(),
  };
  const mockResCreateInvite = {
    inviteUrl: 'abc123',
  };
  const mockValidInvite = {
    validate: jest.fn<(token: string) => Promise<ResValidInvite | null>>(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    mockContext = createInviteMockContext();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InviteService,
        {
          provide: UNIT_OF_WORK,
          useValue: mockUow,
        },
        {
          provide: InviteQueryRepo,
          useValue: mockValidInvite,
        },
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn().mockReturnValue('http://localhost:3000'),
          },
        },
      ],
    }).compile();

    service = module.get<InviteService>(InviteService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  //---------------------------------------//
  describe('createInvitation', () => {
    it('should create invitation', async () => {
      mockUow.execute.mockResolvedValue(mockResCreateInvite);
      const res = await service.create(1, 1, 'org@test.com', [1, 2, 3]);

      expect(res).toEqual(mockResCreateInvite);
    });
    it('should callback in create invitation', async () => {
      mockUow.execute.mockImplementation(
        async (
          callback: (
            context: typeof mockContext,
          ) => Promise<ResCreateInvitation>,
        ) => {
          return callback(mockContext);
        },
      );

      await service.create(1, 1, 'org@test.com', [1, 2, 3]);
      expect(mockContext.inviteRepo.create).toHaveBeenCalledWith(
        1,
        'org@test.com',
        expect.any(String),
        expect.any(Date),
        1,
        [1, 2, 3],
      );
    });
    it('should throw MembershipNotFoundError when creator membership does not exist', async () => {
      mockContext.membershipRepo.findByUserAndOrganization.mockResolvedValue(
        null,
      );

      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await expect(
        service.create(1, 1, 'org@test.com', [1, 2, 3]),
      ).rejects.toThrow(MembershipNotFoundError);

      expect(mockContext.inviteRepo.create).not.toHaveBeenCalled();
    });
    it('should throw InvitationPermissionDeniedError when creator is not ADMIN', async () => {
      mockContext.membershipRoleRepo.findRolesByMembershipId.mockResolvedValue([
        {
          id: 2,
          name: 'MANAGER',
          scope: 'SYSTEM',
          organizationId: null,
        },
      ]);

      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await expect(
        service.create(1, 1, 'org@test.com', [1, 2, 3]),
      ).rejects.toThrow(InvitationPermissionDeniedError);

      expect(
        mockContext.membershipRepo.findByEmailAndOrganization,
      ).not.toHaveBeenCalled();

      expect(mockContext.inviteRepo.create).not.toHaveBeenCalled();
    });
    it('should throw MembershipExistsError when new user is exist', async () => {
      mockContext.membershipRepo.findByEmailAndOrganization.mockResolvedValue({
        id: 1,
        userId: 1,
        organizationId: 10,
      });

      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await expect(
        service.create(1, 1, 'org@test.com', [1, 2, 3]),
      ).rejects.toThrow(MembershipExistsError);

      expect(
        mockContext.inviteRepo.findActiveInviteByEmailAndOrgId,
      ).not.toHaveBeenCalled();

      expect(mockContext.inviteRepo.create).not.toHaveBeenCalled();
    });
    it('should throw InvitationsExistsError when an active invitation already exists', async () => {
      mockContext.inviteRepo.findActiveInviteByEmailAndOrgId.mockResolvedValue({
        id: 1,
        organizationId: 1,
        email: 'org@test.com',
        expiresAt: new Date(),
        createdAt: new Date(),
        createdByMembershipId: 1,
        roleIds: [1, 2, 3],
      });

      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await expect(
        service.create(1, 1, 'org@test.com', [1, 2, 3]),
      ).rejects.toThrow(InvitationsExistsError);

      expect(mockContext.inviteRepo.findRoleByIds).not.toHaveBeenCalled();
      expect(mockContext.inviteRepo.create).not.toHaveBeenCalled();
    });
    it('should throw InvitationRolesInvalidError when roleIds is empty', async () => {
      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await expect(service.create(1, 1, 'org@test.com', [])).rejects.toThrow(
        InvitationRolesInvalidError,
      );
      expect(mockContext.inviteRepo.findRoleByIds).not.toHaveBeenCalled();
      expect(mockContext.inviteRepo.create).not.toHaveBeenCalled();
    });
    it('should throw InvitationRolesInvalidError when roleIds contain duplicates', async () => {
      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await expect(
        service.create(1, 1, 'org@test.com', [2, 2, 3]),
      ).rejects.toThrow(InvitationRolesInvalidError);
      expect(mockContext.inviteRepo.findRoleByIds).not.toHaveBeenCalled();
      expect(mockContext.inviteRepo.create).not.toHaveBeenCalled();
    });
    it('should throw InvitationRolesInvalidError when some roles do not exist', async () => {
      mockContext.inviteRepo.findRoleByIds.mockResolvedValue([
        { id: 1, name: 'ADMIN', scope: 'SYSTEM', organizationId: null },
        { id: 2, name: 'MANAGER', scope: 'SYSTEM', organizationId: null },
      ]);

      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await expect(
        service.create(1, 1, 'org@test.com', [1, 2, 999]),
      ).rejects.toThrow(InvitationRolesInvalidError);

      expect(mockContext.inviteRepo.findRoleByIds).toHaveBeenCalledWith([
        1, 2, 999,
      ]);
      expect(mockContext.inviteRepo.create).not.toHaveBeenCalled();
    });
    it("it('should throw InvitationRolesInvalidError when organization roles belong to another organization', async () => {", async () => {
      mockContext.inviteRepo.findRoleByIds.mockResolvedValue([
        {
          id: 1,
          name: 'TEST_ADMIN',
          scope: 'ORGANIZATION',
          organizationId: 33,
        },
        {
          id: 2,
          name: 'TEST_MANAGER',
          scope: 'ORGANIZATION',
          organizationId: 22,
        },
      ]);

      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await expect(
        service.create(1, 1, 'org@test.com', [1, 2]),
      ).rejects.toThrow(InvitationRolesInvalidError);
      expect(mockContext.inviteRepo.findRoleByIds).toHaveBeenCalledWith([1, 2]);
      expect(mockContext.inviteRepo.create).not.toHaveBeenCalled();
    });
    it('should create an invitation with a system role', async () => {
      const systemRole = {
        id: 2,
        name: 'MANAGER',
        scope: 'SYSTEM',
        organizationId: null,
      } as const;

      mockContext.inviteRepo.findRoleByIds.mockResolvedValue([systemRole]);

      mockContext.inviteRepo.create.mockResolvedValue({
        inviteUrl: 'abc123',
      });

      mockUow.execute.mockImplementation(async (callback) => {
        return callback(mockContext);
      });

      await service.create(1, 1, 'org@test.com', [2]);

      expect(mockContext.inviteRepo.findRoleByIds).toHaveBeenCalledWith([2]);
      expect(mockContext.inviteRepo.create).toHaveBeenCalledWith(
        1,
        'org@test.com',
        expect.any(String),
        expect.any(Date),
        1,
        [2],
      );
    });
  });
  describe('validateInvitation', () => {
    const mockToken = 'mockHashTest';
    it('should validate is successfully', async () => {
      const mockResValidate = {
        org: 'Org',
        email: 'org@test.com',
        expiresAt: new Date(Date.now() + 60_000),
      };
      const mockResValidInvitation = {
        org: 'Org',
        email: 'org@test.com',
      };

      mockValidInvite.validate.mockResolvedValue(mockResValidate);

      const res = await service.validateInvitation(mockToken);

      expect(res).toEqual(mockResValidInvitation);
    });
    it('should throw InvitationInvalidError when valid return null', async () => {
      mockValidInvite.validate.mockResolvedValue(null);

      await expect(service.validateInvitation(mockToken)).rejects.toThrow(
        InvitationInvalidError,
      );
    });
    it('should throw InvitationExpiredError when the invitation has expired', async () => {
      const mockResValidate = {
        org: 'Org',
        email: 'org@test.com',
        expiresAt: new Date(Date.now() - 600_000),
      };

      mockValidInvite.validate.mockResolvedValue(mockResValidate);

      await expect(service.validateInvitation(mockToken)).rejects.toThrow(
        InvitationExpiredError,
      );
    });
    it('should create tokenHash with SHA256', async () => {
      const mockTHash = createHash('sha256').update(mockToken).digest('hex');

      const mockResValidate = {
        org: 'Org',
        email: 'org@test.com',
        expiresAt: new Date(Date.now() + 600_000),
      };

      mockValidInvite.validate.mockResolvedValue(mockResValidate);

      await service.validateInvitation(mockToken);

      expect(mockValidInvite.validate).toHaveBeenCalledWith(mockTHash);
    });
  });
});
