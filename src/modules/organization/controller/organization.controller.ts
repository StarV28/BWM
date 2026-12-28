import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { OrgService } from '../service/org.service.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { AuthGuard } from '@nestjs/passport';
import { ZodPipe } from '../../../common/pipes/zod.pipe.js';
import { createOrgSchema, orgIdSchema } from '../schema/org.schema.js';
import type { CreateOrgInput, OrgIdInput } from '../schema/org.schema.js';

//-------------------------------------------------------------------------------------//

@Controller('organizations')
export class OrganizationController {
  constructor(private readonly service: OrgService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  createOrg(
    @CurrentUser() user: { userId: number },
    @Body(new ZodPipe(createOrgSchema)) body: CreateOrgInput,
  ) {
    return this.service.createOrg(user.userId, body.name);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  findOrg(
    @CurrentUser() user: { userId: number },
    @Param('id', new ZodPipe(orgIdSchema)) id: OrgIdInput,
  ) {
    return this.service.getOrgForUser(user.userId, id);
  }
}
