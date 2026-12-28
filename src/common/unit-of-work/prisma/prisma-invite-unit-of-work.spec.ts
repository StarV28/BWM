import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { PrismaInviteUnitOfWork } from './prisma-invite-unit-of-work.js';
import { InvitePrisma } from '../../../modules/invitation/domain/type/invite.type.js';
import {
  PrismaRoleData,
  Role,
} from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import { Membership } from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import { IInvitationUnitOfWorkContext } from './unit-of-work.interface.js';

//-------------------------------------------------------------------------------------//
describe('PrismaInviteUnitOfWork', () => {
  let unitOfWork: PrismaInviteUnitOfWork;
  const mockPrisma = {
    $transaction:
      jest.fn<<T>(callback: (tx: typeof mockTx) => Promise<T>) => Promise<T>>(),
  };
  const mockTx = {
    invitation: {
      findFirst: jest.fn<() => Promise<InvitePrisma | null>>(),
      create: jest.fn<() => Promise<InvitePrisma>>(),
      findMany: jest.fn<() => Promise<Role[]>>(),
    },
    membership: {
      findFirst: jest.fn<() => Promise<Membership | null>>(),
    },
    membershipRole: {
      findMany: jest.fn<() => Promise<PrismaRoleData[]>>(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(
      async <T>(callback: (tx: typeof mockTx) => Promise<T>): Promise<T> => {
        return await callback(mockTx);
      },
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaInviteUnitOfWork,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    unitOfWork = module.get<PrismaInviteUnitOfWork>(PrismaInviteUnitOfWork);
  });

  it('should be defined', () => {
    expect(unitOfWork).toBeDefined();
  });

  //---------------------------------------//
  describe('Execute', () => {
    it('should callback execute return', async () => {
      const callback = jest
        .fn<() => Promise<string>>()
        .mockResolvedValue('result');

      const res = await unitOfWork.execute(callback);

      expect(res).toBe('result');
      expect(callback).toHaveBeenCalled();
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });
    it('should provide transaction repositories in context', async () => {
      const callback = jest
        .fn<(context: IInvitationUnitOfWorkContext) => Promise<string>>()
        .mockImplementation((context) => {
          expect(context.inviteRepo).toBeDefined();
          expect(context.membershipRepo).toBeDefined();
          expect(context.membershipRoleRepo).toBeDefined();

          return Promise.resolve('result');
        });
      await unitOfWork.execute(callback);

      expect(callback).toHaveBeenCalled();
    });
    it('should throw error when transaction fails', async () => {
      const error = new Error('Transaction error');

      mockPrisma.$transaction.mockRejectedValue(error);

      await expect(
        unitOfWork.execute(() => Promise.resolve('result')),
      ).rejects.toThrow(error);
    });
    it('should provide transaction repositories method in context', async () => {
      const callback = jest
        .fn<(context: IInvitationUnitOfWorkContext) => Promise<string>>()
        .mockImplementation((context) => {
          expect(context.inviteRepo).toHaveProperty('create');
          expect(context.inviteRepo).toHaveProperty(
            'findActiveInviteByEmailAndOrgId',
          );
          expect(context.inviteRepo).toHaveProperty('findRoleByIds');
          expect(context.membershipRepo).toHaveProperty(
            'findByEmailAndOrganization',
          );
          expect(context.membershipRepo).toHaveProperty(
            'findByUserAndOrganization',
          );
          expect(context.membershipRoleRepo).toHaveProperty(
            'findRolesByMembershipId',
          );
          return Promise.resolve('result');
        });
      await unitOfWork.execute(callback);

      expect(callback).toHaveBeenCalled();
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });
  });
});
