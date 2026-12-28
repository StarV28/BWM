import { TestingModule, Test } from '@nestjs/testing';
import { jest } from '@jest/globals';
import { PrismaService } from '../../../../infrastructure/prisma/prisma.service.js';
import { InviteQueryRepo } from './invite-query.repo.js';
import { InvitationForValidation } from '../../domain/type/invite.type.js';

//-------------------------------------------------------------------------------------//
describe('InviteQueryRepo', () => {
  let repo: InviteQueryRepo;
  const mockPrisma = {
    invitation: {
      findUnique: jest.fn<() => Promise<InvitationForValidation | null>>(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InviteQueryRepo,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    repo = module.get<InviteQueryRepo>(InviteQueryRepo);
  });

  it('should be defined', () => {
    expect(repo).toBeDefined();
  });
  //---------------------------------------//
  describe('validate', () => {
    const tokenHash = 'sss123';
    it('should validate successfully', async () => {
      const mockResInviteForValid = {
        org: 'Org',
        email: 'org@test.com',
        expiresAt: new Date(Date.now() + 60_000),
      };

      const mockInviteForValid = {
        organization: {
          name: 'Org',
        },
        email: 'org@test.com',
        expiresAt: mockResInviteForValid.expiresAt,
      };

      mockPrisma.invitation.findUnique.mockResolvedValue(
        mockInviteForValid as never,
      );

      const res = await repo.validate(tokenHash);

      expect(res).toEqual(mockResInviteForValid);
      expect(mockPrisma.invitation.findUnique).toHaveBeenCalledWith({
        where: {
          tokenHash,
        },
        select: {
          email: true,
          expiresAt: true,
          organization: {
            select: {
              name: true,
            },
          },
        },
      });
    });
    it('should validate return null', async () => {
      mockPrisma.invitation.findUnique.mockResolvedValue(null);

      const res = await repo.validate(tokenHash);

      expect(res).toBeNull();
    });
  });
});
