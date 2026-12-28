import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module.js';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import { JwtService } from '../../src/modules/auth/service/jwt/jwt.service.js';
import { OrgTestHelper } from './org-helper/helper.js';
import type { CreateUserInput } from '../../src/modules/users/schema/user.schema.js';

//-------------------------------------------------------------------------------------//

describe('Integration Test create Organization', () => {
  let app: INestApplication<App>;
  let prismaService: PrismaService;
  let jwtService: JwtService;
  let token: string;
  let user: { id: number };
  let helper: OrgTestHelper;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    prismaService = module.get<PrismaService>(PrismaService);

    jwtService = module.get<JwtService>(JwtService);

    app = module.createNestApplication();

    await app.init();

    await prismaService.membershipRole.deleteMany();
    await prismaService.membership.deleteMany();
    await prismaService.userIdentity.deleteMany();
    await prismaService.organization.deleteMany();
    await prismaService.user.deleteMany();

    const payload: CreateUserInput = {
      name: 'Jon',
      email: 'jon@test.com',
    };
    user = await prismaService.user.create({ data: payload });
    token = jwtService.createToken(user.id);
    helper = new OrgTestHelper(app);
  });
  afterEach(async () => {
    await app.close();
  });

  describe('CreateOrganization', () => {
    it('should create an organization', async () => {
      const payload = 'OrgTest';
      const response = await helper.create(payload, token);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        id: expect.any(Number) as number,
        name: payload,
      });

      const organization = await prismaService.organization.findUnique({
        where: { id: response.body.id },
      });

      expect(organization).not.toBeNull();
      expect(organization?.name).toBe(payload);

      const membership = await prismaService.membership.findFirst({
        where: {
          userId: user.id,
          organizationId: organization!.id,
        },
      });

      expect(membership).not.toBeNull();

      const membershipRole = await prismaService.membershipRole.findFirst({
        where: {
          membershipId: membership!.id,
        },
        include: {
          role: true,
        },
      });

      expect(membershipRole).not.toBeNull();
      expect(membershipRole?.role.name).toBe('ADMIN');
    });
    it('should return 401 when token is missing', async () => {
      const response = await helper.createWithError('OrgTest');

      expect(response.status).toBe(401);
    });
    it('should return 401 when token is invalid', async () => {
      const invalidToken = 'invalid token';
      const response = await helper.createWithError('OrgTest', invalidToken);

      expect(response.status).toBe(401);
    });
  });
  describe('FindOrganizationById', () => {
    it('should find organization by id', async () => {
      const payload = 'OrgTest';
      const org = await helper.create(payload, token);
      const response = await helper.getById(org.body.id, token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        id: expect.any(Number) as number,
        name: payload,
      });
    });
    it('should return 404 when user is not a member of the organization', async () => {
      const organization = await helper.create('OrgTest', token);

      const secondUser = await prismaService.user.create({
        data: {
          name: 'Jane',
          email: 'jane@test.com',
        },
      });

      const secondToken = jwtService.createToken(secondUser.id);

      const response = await helper.getByIdError(
        organization.body.id,
        secondToken,
      );

      expect(response.status).toBe(404);
    });
    it('should return error when organization not exist', async () => {
      const response = await helper.getByIdError(99, token);

      expect(response.status).toBe(404);
    });
  });
});
