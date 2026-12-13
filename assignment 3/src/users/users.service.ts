import { Inject, Injectable } from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/storage.tokens';
import { FixFlowStore, UserRecord } from '../storage/storage.types';
import { Role } from '../common/enums/role.enum';

export interface SafeUser {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  supportedCategoryIds: number[];
  createdAt: Date;
}

@Injectable()
export class UsersService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  toSafeUser(user: UserRecord): SafeUser {
    const { passwordHash: _ignored, ...safe } = user;
    return safe;
  }

  async findByEmail(email: string): Promise<UserRecord | undefined> {
    return this.store.findUserByEmail(this.normalizeEmail(email));
  }

  async findById(id: number): Promise<UserRecord | undefined> {
    return this.store.findUserById(id);
  }

  async listAll(): Promise<SafeUser[]> {
    const users = await this.store.listUsers();
    return users.map((u) => this.toSafeUser(u));
  }

  async createRequester(data: {
    fullName: string;
    email: string;
    passwordHash: string;
  }): Promise<SafeUser> {
    const created = await this.store.createUser({
      fullName: data.fullName,
      email: this.normalizeEmail(data.email),
      passwordHash: data.passwordHash,
      role: Role.REQUESTER,
      supportedCategoryIds: [],
    });
    return this.toSafeUser(created);
  }
}
