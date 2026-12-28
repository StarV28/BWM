import { Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import { IMembershipRepository } from '../prisma/unit-of-work.interface.js';
import type { Membership } from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';

//-------------------------------------------------------------------------------------//
@Injectable()
export class PrismaMembershipRepo implements IMembershipRepository {
  constructor(private readonly tx: Prisma.TransactionClient) {}
  //---------------------------------------//
  create(userId: number, organizationId: number): Promise<Membership> {
    return this.tx.membership.create({
      data: {
        userId,
        organizationId,
      },
    });
  }
  //---------------------------------------//
  findByUserAndOrganization(
    userId: number,
    organizationId: number,
  ): Promise<Membership | null> {
    return this.tx.membership.findFirst({
      where: {
        userId,
        organizationId,
      },
    });
  }
  //---------------------------------------//
  findByEmailAndOrganization(
    email: string,
    organizationId: number,
  ): Promise<Membership | null> {
    return this.tx.membership.findFirst({
      where: {
        organizationId,
        user: {
          email,
        },
      },
    });
  }
}
