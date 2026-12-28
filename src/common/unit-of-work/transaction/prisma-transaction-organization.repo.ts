import { Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import { IOrganizationRepository } from '../prisma/unit-of-work.interface.js';
import type { Organization } from '../../../modules/organization/domain/type/org.type.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class PrismaTransactionOrganizationRepo implements IOrganizationRepository {
  constructor(private readonly tx: Prisma.TransactionClient) {}

  async create(name: string): Promise<Organization> {
    return this.tx.organization.create({ data: { name } });
  }
}
