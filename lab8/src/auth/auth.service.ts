import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';

export interface User {
  id: number;
  fullName: string;
  email: string;
  password: string;
}

@Injectable()
export class AuthService {
  private users: User[] = [];

  signup(body: { fullName: string; email: string; password: string }) {
    const exists = this.users.find((u) => u.email === body.email);
    if (exists) {
      throw new BadRequestException('Email is already registered');
    }

    const newUser: User = {
      id: this.users.length + 1,
      fullName: body.fullName,
      email: body.email,
      password: body.password,
    };
    this.users.push(newUser);

    return {
      message: 'Account registered successfully',
      user: { id: newUser.id, fullName: newUser.fullName, email: newUser.email },
    };
  }

  login(body: { email: string; password: string }) {
    const user = this.users.find(
      (u) => u.email === body.email && u.password === body.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      message: 'Successfully logged in',
      user: { id: user.id, fullName: user.fullName, email: user.email },
    };
  }
}