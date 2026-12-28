import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/prisma/prisma.service.js';
import { IInvitationQueryRepo } from './invite-query.repo.interface.js';
import { InvitationForValidation } from '../../domain/type/invite.type.js';

//-------------------------------------------------------------------------------------//
@Injectable()
export class InviteQueryRepo implements IInvitationQueryRepo {
  constructor(private readonly prisma: PrismaService) {}

  //---------------------------------------//
  async validate(tokenHash: string): Promise<InvitationForValidation | null> {
    const invitation = await this.prisma.invitation.findUnique({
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

    if (!invitation) return null;

    return {
      org: invitation.organization.name,
      email: invitation.email,
      expiresAt: invitation.expiresAt,
    };
  }
}
