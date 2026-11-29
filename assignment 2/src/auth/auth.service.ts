import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Role } from '../common/enums/role.enum';
import { FIXFLOW_STORE } from '../storage/storage.tokens';
import { FixFlowStore } from '../storage/storage.types';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface JwtPayload {
  sub: number;
  email: string;
  fullName: string;
  role: Role;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  async register(dto: RegisterDto) {
    const normalizedEmail = this.usersService.normalizeEmail(dto.email);
    return this.store.withLock(`user-email:${normalizedEmail}`, async () => {
      const existing = await this.usersService.findByEmail(normalizedEmail);
      if (existing) {
        throw new ConflictException('Email is already registered');
      }

      const passwordHash = await bcrypt.hash(dto.password, 10);
      return this.usersService.createRequester({
        fullName: dto.fullName,
        email: normalizedEmail,
        passwordHash,
      });
    });
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: this.usersService.toSafeUser(user),
    };
  }
}
