import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UsersService } from '../../users/service/users.service.js';
import {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
  listUserSchema,
} from '../schema/user.schema.js';
import { ZodPipe } from '../../../common/pipes/zod.pipe.js';
import type {
  CreateUserInput,
  UserIdOutput,
  UpdateUserInput,
  ListUserInput,
} from '../schema/user.schema.js';

//-------------------------------------------------------------------------------------//

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(@Query(new ZodPipe(listUserSchema)) query: ListUserInput) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', new ZodPipe(userIdSchema)) id: UserIdOutput) {
    return this.usersService.findOne(id);
  }

  @Post()
  create(@Body(new ZodPipe(createUserSchema)) dto: CreateUserInput) {
    return this.usersService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', new ZodPipe(userIdSchema)) id: UserIdOutput,
    @Body(new ZodPipe(updateUserSchema)) body: UpdateUserInput,
  ) {
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', new ZodPipe(userIdSchema)) id: UserIdOutput) {
    return this.usersService.delete(id);
  }
}
