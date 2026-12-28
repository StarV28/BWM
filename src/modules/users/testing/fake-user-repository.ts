import { User } from '../../../shared/domain/user/user.type.js';
import { UserRepository } from '../repository/user.repo.interface.js';
import type {
  CreateUserInput,
  UpdateUserInput,
  ListUserInput,
} from '../schema/user.schema.js';
import type { PaginateResult } from '../domain/types/user.type.js';

//-------------------------------------------------------------------------------------//

export class FakeUserRepository implements UserRepository {
  private users: User[] = [];
  private userId = 1;
  //---Testing helper adds user directly to repository------------------------------------//
  add(user: User): void {
    this.users.push(user);
  }
  //---------------------------------------//
  findOne(id: number): Promise<User | undefined> {
    return Promise.resolve(this.users.find((user) => user.id === id));
  }
  findAll(query: ListUserInput): Promise<PaginateResult<User>> {
    const skip = (query.page - 1) * query.limit;
    const data = this.users.slice(skip, skip + query.limit);

    return Promise.resolve({
      data,
      total: this.users.length,
    });
  }
  findByEmail(email: string): Promise<User | undefined> {
    const user = this.users.find((user) => user.email === email);
    return Promise.resolve(user);
  }
  create(data: CreateUserInput): Promise<User> {
    const user: User = {
      id: this.userId++,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data,
    };
    this.users.push(user);
    return Promise.resolve(user);
  }
  update(id: number, data: UpdateUserInput): Promise<User> {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      throw new Error('Invariant violated: user should exist');
    }
    Object.assign(user, data);
    return Promise.resolve(user);
  }
  delete(id: number): Promise<void> {
    const index = this.users.findIndex((user) => user.id === id);
    if (index === -1) {
      throw new Error('Invariant violated: user should exist');
    }

    this.users.splice(index, 1);
    return Promise.resolve();
  }
}
