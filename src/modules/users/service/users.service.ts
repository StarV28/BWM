import { Injectable, Inject } from '@nestjs/common';
import { UserNotFoundError } from '../domain/errors/user-not-found.error.js';
import { UserAlreadyExistsError } from '../domain/errors/user-already-exists.error.js';
import { LoggerService } from '../../../common/logger/logger.service.js';
import { USER_REPOSITORY } from '../users.constants.js';
import type { User } from '../../../shared/domain/user/user.type.js';
import type {
  CreateUserInput,
  UpdateUserInput,
  ListUserInput,
} from './../schema/user.schema.js';
import type { UserRepository } from '../repository/user.repo.interface.js';
import { PaginateResult } from '../domain/types/user.type.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class UsersService {
  private readonly context = UsersService.name;
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepo: UserRepository,
    private readonly logger: LoggerService,
  ) {}

  //---------------------------------------//
  async findAll(query: ListUserInput): Promise<PaginateResult<User>> {
    return this.userRepo.findAll(query);
  }
  //---------------------------------------//
  async findOne(id: number): Promise<User> {
    const user = await this.userRepo.findOne(id);
    if (!user) {
      throw new UserNotFoundError();
    }
    return user;
  }
  //---------------------------------------//
  async create(data: CreateUserInput) {
    const existingUser = await this.userRepo.findByEmail(data.email);

    if (existingUser) {
      throw new UserAlreadyExistsError();
    }

    const user = await this.userRepo.create(data);

    this.logger.log({
      message: 'User created ',
      context: this.context,
      metadata: { userId: user.id },
    });

    return user;
  }
  //---------------------------------------//
  async update(id: number, data: UpdateUserInput): Promise<User> {
    await this.findOne(id);
    return this.userRepo.update(id, data);
  }
  //---------------------------------------//
  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.userRepo.delete(id);
  }
}
