import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module.js';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import type { CreateUserInput } from '../../src/modules/users/schema/user.schema.js';
import type { User } from '../../src/shared/domain//user/user.type.js';
import type { PaginateResult } from '../../src/modules/users/domain/types/user.type.js';

//-------------------------------------------------------------------------------------//
describe('Integration Test create User', () => {
  let app: INestApplication<App>;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    prismaService = moduleFixture.get<PrismaService>(PrismaService);

    app = moduleFixture.createNestApplication();

    await app.init();

    await prismaService.user.deleteMany();
  });
  afterEach(async () => {
    await app.close();
  });
  //-----test data--------------------------------------------------------------------------------//

  const payload: CreateUserInput = {
    name: 'Jon',
    email: 'jon@test.com',
  };
  const users: CreateUserInput[] = [
    { name: 'Jon', email: 'jon@test.com' },
    { name: 'Jon1', email: 'jon1@test.com' },
    { name: 'Jon2', email: 'jon2@test.com' },
    { name: 'Jon3', email: 'jon3@test.com' },
    { name: 'Jon4', email: 'jon4@test.com' },
  ];
  //----helper---------------------------------------------------------------------------------//

  const createUser = async (payload: CreateUserInput): Promise<User> => {
    const res = await request(app.getHttpServer())
      .post('/users')
      .send(payload)
      .expect(201);

    return res.body as User;
  };

  const createUsers = async (users: CreateUserInput[]): Promise<void> => {
    await Promise.all(
      users.map((u) =>
        request(app.getHttpServer()).post('/users').send(u).expect(201),
      ),
    );
  };

  //-----test--------------------------------------------------------------------------------//

  describe('create user', () => {
    it('should create user', async () => {
      await createUser(payload);

      const user = await prismaService.user.findUnique({
        where: {
          email: payload.email,
        },
      });
      expect(user).toBeDefined();
      expect(user?.name).toBe(payload.name);
    });

    it('should not create user with existing email', async () => {
      await createUser(payload);

      await request(app.getHttpServer())
        .post('/users')
        .send(payload)
        .expect(409)
        .expect((response) => {
          const body = response.body as { message: string };
          expect(body.message).toBe('User already exist');
        });
    });

    it('should not create user with invalid email', async () => {
      const invalidDto = {
        name: 'Jon',
        email: 'not-valid-email',
      };

      await request(app.getHttpServer())
        .post('/users')
        .send(invalidDto)
        .expect(400);

      const response = await prismaService.user.findUnique({
        where: {
          email: invalidDto.email,
        },
      });
      expect(response).toBeNull();
    });
  });

  describe('find user', () => {
    it('should find user by id', async () => {
      const user = await createUser(payload);

      await request(app.getHttpServer()).get(`/users/${user.id}`).expect(200);
    });

    it('should not find user with invalid id', async () => {
      await request(app.getHttpServer()).get('/users/abc').expect(400);
    });

    it('should not find user with not-existent id', async () => {
      const userId = 99999;
      await request(app.getHttpServer()).get(`/users/${userId}`).expect(404);
    });
  });

  describe('findAll users', () => {
    it('should find all users', async () => {
      await createUsers(users);

      const response = await request(app.getHttpServer())
        .get('/users')
        .query({ page: 2, limit: 2 });

      const body = response.body as PaginateResult<User>;

      expect(body.total).toBe(5);
      expect(body.data).toHaveLength(2);
    });
  });

  describe('update user', () => {
    it('should update user', async () => {
      const { id } = await createUser(payload);

      const result = await request(app.getHttpServer())
        .patch(`/users/${id}`)
        .send({ name: 'Lola' })
        .expect(200);

      const user = result.body as User;

      expect(user.name).toBe('Lola');
      expect(user.email).toBe('jon@test.com');
      expect(user.id).toBe(id);
    });
  });

  describe('delete user', () => {
    it('should delete user', async () => {
      const user = await createUser(payload);

      await request(app.getHttpServer()).del(`/users/${user.id}`).expect(204);

      const delUser = await prismaService.user.findUnique({
        where: {
          id: user.id,
        },
      });

      expect(delUser).toBeNull();
    });
  });
});
