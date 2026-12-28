import type { User } from '../../../shared/domain/user/user.type.js';
import type {
  CreateUserInput,
  UpdateUserInput,
  ListUserInput,
} from '../schema/user.schema.js';
import { PaginateResult } from '../domain/types/user.type.js';
//---------------------------------------//

export interface UserRepository {
  findAll(query: ListUserInput): Promise<PaginateResult<User>>;

  findOne(id: number): Promise<User | undefined>;

  findByEmail(email: string): Promise<User | undefined>;

  create(data: CreateUserInput): Promise<User>;

  update(id: number, data: UpdateUserInput): Promise<User>;

  delete(id: number): Promise<void>;
}
