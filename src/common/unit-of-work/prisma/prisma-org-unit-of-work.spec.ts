import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaOrgUnitOfWork } from './prisma-org-unit-of-work.js';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import type { IOrganizationUnitOfWorkContext } from './unit-of-work.interface.js';
import type {
  Membership,
  MembershipRole,
  SystemRole,
} from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import type { Organization } from '../../../modules/organization/domain/type//org.type.js';

//-------------------------------------------------------------------------------------//
describe('PrismaUnitOfWork', () => {
  let unitOfWork: PrismaOrgUnitOfWork;
  const mockPrisma = {
    $transaction:
      jest.fn<<T>(callback: (tx: typeof mockTx) => Promise<T>) => Promise<T>>(),
  };
  const mockTx = {
    organization: {
      create: jest.fn<() => Promise<Organization>>(),
    },
    membership: {
      create: jest.fn<() => Promise<Membership>>(),
    },
    membershipRole: {
      create: jest.fn<() => Promise<MembershipRole>>(),
    },
    role: {
      findFirstOrThrow: jest.fn<() => Promise<SystemRole>>(),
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
        PrismaOrgUnitOfWork,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    unitOfWork = module.get<PrismaOrgUnitOfWork>(PrismaOrgUnitOfWork);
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
    });
    it('should provide transaction repositories in context', async () => {
      const callback = jest
        .fn<(context: IOrganizationUnitOfWorkContext) => Promise<string>>()
        .mockImplementation((context) => {
          expect(context.organizationRepo).toBeDefined();
          expect(context.membershipRepo).toBeDefined();
          expect(context.membershipRoleRepo).toBeDefined();
          expect(context.roleRepo).toBeDefined();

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
      ).rejects.toThrow('Transaction error');
    });
  });
});
