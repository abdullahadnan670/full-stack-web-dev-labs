import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

export interface User {
  id: number;
  fullName: string;
  email: string;
  password: string;
  role: string;
}

@Injectable()
export class AuthService {
  private users: User[] = [
    {
      id: 1,
      fullName: 'Demo Customer',
      email: 'user@example.com',
      password: 'password123',
      role: 'USER',
    },
  ];

  signup(dto: SignupDto) {
    const email = dto.email.trim().toLowerCase();
    const exists = this.users.find((u) => u.email === email);
    if (exists) {
      throw new BadRequestException('Email is already registered');
    }

    const newUser: User = {
      id: this.users.length + 1,
      fullName: dto.fullName.trim(),
      email,
      password: dto.password,
      role: 'USER',
    };
    this.users.push(newUser);

    return {
      message: 'Account registered successfully',
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
      },
    };
  }

  login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = this.users.find(
      (u) => u.email === email && u.password === dto.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
    const accessToken = Buffer.from(
      JSON.stringify(tokenPayload),
      'utf8',
    ).toString('base64url');

    return {
      message: 'Successfully logged in',
      accessToken,
      user: tokenPayload,
    };
  }
}
