import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { z } from 'zod';

//---type for response Organization------------//

export const createOrgResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
});

//-------------------------------------------------------------------------------------//
export class OrgTestHelper {
  constructor(private readonly app: INestApplication<App>) {}

  async create(name: string, token: string) {
    const response = await request(this.app.getHttpServer())
      .post('/organizations')
      .set('Authorization', `Bearer ${token}`)
      .send({ name });

    return {
      status: response.status,
      body: createOrgResponseSchema.parse(response.body),
    };
  }

  async createWithError(name: string, token?: string) {
    const response = await request(this.app.getHttpServer())
      .post('/organizations')
      .set('Authorization', token ? `Bearer ${token}` : '')
      .send({ name });

    return {
      status: response.status,
    };
  }

  async getById(id: number, token: string) {
    const response = await request(this.app.getHttpServer())
      .get(`/organizations/${id}`)
      .set('Authorization', `Bearer ${token}`);

    return {
      status: response.status,
      body: createOrgResponseSchema.parse(response.body),
    };
  }

  async getByIdError(id: number, token?: string) {
    const response = await request(this.app.getHttpServer())
      .get(`/organizations/${id}`)
      .set('Authorization', token ? `Bearer ${token}` : '');

    return {
      status: response.status,
    };
  }
}
