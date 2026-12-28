import { Injectable } from '@nestjs/common';
import type { Organization } from '../domain/type/org.type.js';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { IPrismaOrgRepo } from './prisma-org.repo.interface.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class PrismaOrgRepo implements IPrismaOrgRepo {
  constructor(private readonly prisma: PrismaService) {}

  async findOrgForUser(
    userId: number,
    orgId: number,
  ): Promise<Organization | null> {
    return this.prisma.organization.findFirst({
      where: {
        id: orgId,
        memberships: {
          some: {
            userId,
          },
        },
      },
    });
  }
}
