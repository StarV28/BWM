import { Body, Controller, Post, Get, Query, UseGuards } from '@nestjs/common';
import { InviteService } from '../service/invite.service.js';
import { AuthGuard } from '@nestjs/passport';
import { ZodPipe } from '../../../common/pipes/zod.pipe.js';
import {
  createInvitationSchema,
  validateInvitationSchema,
} from '../schema/invite.schema.js';
import type {
  CreateInviteInput,
  ValidateInvitationInput,
} from '../schema/invite.schema.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';

//-------------------------------------------------------------------------------------//

@Controller('invitations')
export class InviteController {
  constructor(private readonly service: InviteService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  createInvite(
    @CurrentUser() user: { userId: number },
    @Body(new ZodPipe(createInvitationSchema)) body: CreateInviteInput,
  ) {
    return this.service.create(
      body.organizationId,
      user.userId,
      body.email,
      body.roleIds,
    );
  }

  @Get('validate')
  validateInvitation(
    @Query(new ZodPipe(validateInvitationSchema))
    query: ValidateInvitationInput,
  ) {
    return this.service.validateInvitation(query.token);
  }
}
