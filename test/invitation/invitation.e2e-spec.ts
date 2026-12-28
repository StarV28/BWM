import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module.js';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import { JwtService } from '../../src/modules/auth/service/jwt/jwt.service.js';
import type { CreateUserInput } from '../../src/modules/users/schema/user.schema.js';
import { OrgTestHelper } from '../organization /org-helper/helper.js';

//-------------------------------------------------------------------------------------//

describe('Integration Test create Invitation', () => {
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

    await prismaService.invitationRole.deleteMany();
    await prismaService.invitation.deleteMany();
    await prismaService.membershipRole.deleteMany();
    await prismaService.membership.deleteMany();
    await prismaService.userIdentity.deleteMany();
    await prismaService.organization.deleteMany();
    await prismaService.user.deleteMany();

    const payload: CreateUserInput = {
      name: 'Jon',
      email: 'jom@test.com',
    };
    user = await prismaService.user.create({ data: payload });
    token = jwtService.createToken(user.id);
    helper = new OrgTestHelper(app);
  });

  afterEach(async () => {
    await app.close();
  });

  describe('CreateInvitation', () => {
    it('should create an invitation', async () => {
      const payload = 'OrgTest';
      const response = await helper.create(payload, token);
      expect(response.status).toBe(201);
      expect(app).toBeDefined();

      const role = await prismaService.role.findFirstOrThrow({
        where: {
          name: 'EMPLOYEE',
          scope: 'SYSTEM',
          organizationId: null,
        },
      });
      const invitationPayload = {
        organizationId: response.body.id,
        email: 'iryna@test.com',
        roleIds: [role.id],
      };

      const invitationResponse = await request(app.getHttpServer())
        .post('/invitations')
        .set('Authorization', `Bearer ${token}`)
        .send(invitationPayload);

      expect(invitationResponse.status).toBe(201);
      const invitationBody = invitationResponse.body as { inviteUrl: string };
      expect(invitationBody.inviteUrl).toContain('/invitations?token=');

      const invitation = await prismaService.invitation.findFirst({
        where: {
          organizationId: response.body.id,
          email: 'iryna@test.com',
        },
        include: {
          invitationRoles: {
            include: {
              role: true,
            },
          },
        },
      });

      expect(invitation).not.toBeNull();
      expect(invitation?.invitationRoles).toHaveLength(1);
      expect(invitation?.invitationRoles[0]?.role.name).toBe('EMPLOYEE');
    });
  });
});
