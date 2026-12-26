======================================================================
ASSIGNMENT 3 (NestJS + PostgreSQL Backend - FixFlow)
======================================================================

--- FILE: assignment 3/package.json ---
{
  "name": "fixflow-api",
  "version": "1.0.0",
  "description": "FixFlow - Campus Maintenance and Service Dispatch System (NestJS API)",
  "author": "",
  "private": true,
  "license": "UNLICENSED",
  "scripts": {
    "build": "nest build",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:prod": "node dist/main",
    "seed": "ts-node -r tsconfig-paths/register src/seed.ts",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:e2e": "jest --config ./test/jest-e2e.json"
  },
  "dependencies": {
    "@nestjs/common": "^11.0.1",
    "@nestjs/config": "^4.0.0",
    "@nestjs/core": "^11.0.1",
    "@nestjs/jwt": "^11.0.0",
    "@nestjs/platform-express": "^11.0.1",
    "@nestjs/typeorm": "^11.0.0",
    "bcryptjs": "^2.4.3",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1",
    "pg": "^8.13.1",
    "typeorm": "^0.3.20"
  },
  "devDependencies": {
    "@nestjs/cli": "^11.0.0",
    "@nestjs/schematics": "^11.0.0",
    "@nestjs/testing": "^11.0.1",
    "@types/bcryptjs": "^2.4.6",
    "@types/express": "^5.0.0",
    "@types/jest": "^29.5.14",
    "@types/node": "^22.10.0",
    "@types/supertest": "^6.0.2",
    "jest": "^29.7.0",
    "prettier": "^3.4.2",
    "source-map-support": "^0.5.21",
    "supertest": "^7.0.0",
    "ts-jest": "^29.2.5",
    "ts-loader": "^9.5.2",
    "ts-node": "^10.9.2",
    "tsconfig-paths": "^4.2.0",
    "typescript": "^5.7.3"
  },
  "jest": {
    "moduleFileExtensions": [
      "js",
      "json",
      "ts"
    ],
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "transform": {
      "^.+\\.(t|j)s$": "ts-jest"
    },
    "collectCoverageFrom": [
      "**/*.(t|j)s"
    ],
    "coverageDirectory": "../coverage",
    "testEnvironment": "node"
  }
}


--- FILE: assignment 3/.env.example ---
PORT=3000
JWT_SECRET=change-me-to-a-long-random-secret
JWT_EXPIRES_IN=1h
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=fixflow
DB_SSL=false


--- FILE: assignment 3/README.md ---
# FixFlow - Campus Maintenance and Service Dispatch System

- **Student Name:** `Abdullah`
- **Roll Number:** `241861`
- **Course:** Full Stack Web Development (CS-301), Fall 2026 â€” Assignment 2

## Tested Environment
- **Node.js:** `v24.18.0`
- **NestJS:** `@nestjs/core` / `@nestjs/common` `^11.0.1`
- **TypeScript:** `^5.7.3`

## Installation & Configuration
```bash
npm install
cp .env.example .env
```
Configure `.env` with your local `PORT`, `JWT_SECRET`, and `JWT_EXPIRES_IN`.

## Commands
- **Seed & inspect demo data:** `npm run seed`
- **Start development server:** `npm run start:dev`
- **Build:** `npm run build`
- **Unit tests (including `FIXFLOW_STORE` token replacement):** `npm test`
- **End-to-end acceptance tests:** `npm run test:e2e`

## Seeded Demonstration Accounts
All seeded accounts use password **`FixFlow123`**:

| ID | Role | Email | Notes |
| --- | --- | --- | --- |
| 1 | `REQUESTER` | `requester1@fixflow.edu` | Amina Khan |
| 2 | `REQUESTER` | `requester2@fixflow.edu` | Bilal Ahmed |
| 3 | `TECHNICIAN` | `tech1@fixflow.edu` | Supports Categories `[1, 2]` (Electrical, Plumbing) |
| 4 | `TECHNICIAN` | `tech2@fixflow.edu` | Supports Category `[3]` (IT Support) |
| 5 | `TECHNICIAN` | `tech3@fixflow.edu` | Supports Categories `[1, 3, 4]` (Electrical, IT Support, Furniture) |
| 6 | `DISPATCHER` | `dispatcher@fixflow.edu` | Zainab Siddiqui |

## Storage & Database Persistence (PostgreSQL + TypeORM)
- The application uses **PostgreSQL** via **TypeORM** (`@nestjs/typeorm`, `typeorm`, `pg`) in [DatabaseFixFlowStore](src/storage/database-fixflow.store.ts), bound to the `FIXFLOW_STORE` injection token in [StorageModule](src/storage/storage.module.ts).
- Database connection is configured in `.env` via `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `DB_SSL`.
- Create the PostgreSQL database first (e.g. `createdb fixflow` or `CREATE DATABASE fixflow;` in `psql`).
- TypeORM `synchronize: true` automatically creates the 5 tables (`users`, `categories`, `service_requests`, `status_history`, `feedback`) on startup.
- On first startup (when `users` is empty), the store automatically seeds 4 categories (`Electrical`, `Plumbing`, `IT Support`, `Furniture`), 6 users, and 3 representative requests.
- All changes persist across server restarts in PostgreSQL. Run `npm run seed` at any time to truncate and re-seed the database.

## API Endpoints (`/api`)
- `POST /api/auth/register` â€” Public requester registration (`201`)
- `POST /api/auth/login` â€” Credential login returning JWT (`200`)
- `GET /api/categories` â€” List active categories (authenticated, `200`)
- `POST /api/categories` â€” Create category (`DISPATCHER`, `201`)
- `PATCH /api/categories/:id` â€” Update/deactivate category (`DISPATCHER`, `200`)
- `POST /api/requests` â€” Create service request (`REQUESTER`, `201`)
- `GET /api/requests` â€” Scoped list with `search`, `categoryId`, `status`, `priority`, `page`, `limit` (`200`)
- `GET /api/requests/:id` â€” Scoped request details, assignment, history, feedback (`200`)
- `PATCH /api/requests/:id` â€” Edit own `OPEN` request (`REQUESTER`, `200`)
- `POST /api/requests/:id/cancel` â€” Cancel own `OPEN` request (`REQUESTER`, `200`)
- `POST /api/requests/:id/assign` â€” Assign technician (`DISPATCHER`, `200`)
- `POST /api/requests/:id/start` â€” Start assigned job (`TECHNICIAN`, `200`)
- `POST /api/requests/:id/resolve` â€” Resolve job with `resolutionNote` (`TECHNICIAN`, `200`)
- `POST /api/requests/:id/close` â€” Confirm & close `RESOLVED` request (`REQUESTER`, `200`)
- `POST /api/requests/:id/reopen` â€” Reopen `RESOLVED` request with `reason` (`REQUESTER`, `200`)
- `POST /api/requests/:id/feedback` â€” Submit rating (1â€“5) & optional comment for `CLOSED` request (`REQUESTER`, `201`)
- `GET /api/dashboard` â€” Role-specific summary & technician ratings (`200`)

## Known Limitations
- Uses TypeORM `synchronize: true` for simplicity in development/viva; production deployments should use formal TypeORM migrations instead.
- Refresh tokens and token revocation/logout are omitted as optional extensions.


--- FILE: assignment 3/src\app.module.ts ---
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { ResponseWrapperInterceptor } from './common/interceptors/response-wrapper.interceptor';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { ReportsModule } from './reports/reports.module';
import { RequestsModule } from './requests/requests.module';
import { CategoryEntity } from './storage/entities/category.entity';
import { FeedbackEntity } from './storage/entities/feedback.entity';
import { ServiceRequestEntity } from './storage/entities/service-request.entity';
import { StatusHistoryEntity } from './storage/entities/status-history.entity';
import { UserEntity } from './storage/entities/user.entity';
import { StorageModule } from './storage/storage.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST') || 'localhost',
        port: Number(config.get<string>('DB_PORT')) || 5432,
        username: config.get<string>('DB_USER') || 'postgres',
        password: config.get<string>('DB_PASSWORD') || 'postgres',
        database: config.get<string>('DB_NAME') || 'fixflow',
        ssl:
          config.get<string>('DB_SSL') === 'true'
            ? { rejectUnauthorized: false }
            : false,
        entities: [
          UserEntity,
          CategoryEntity,
          ServiceRequestEntity,
          StatusHistoryEntity,
          FeedbackEntity,
        ],
        synchronize: true,
      }),
    }),
    StorageModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    RequestsModule,
    ReportsModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseWrapperInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}


--- FILE: assignment 3/src\auth\auth.controller.ts ---
import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}


--- FILE: assignment 3/src\auth\auth.module.ts ---
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') || 'dev-fixflow-secret-key',
        signOptions: {
          expiresIn: (config.get<string>('JWT_EXPIRES_IN') || '1h') as `${number}${'s' | 'm' | 'h' | 'd'}`,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [JwtModule],
})
export class AuthModule {}


--- FILE: assignment 3/src\auth\auth.service.ts ---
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


--- FILE: assignment 3/src\auth\dto\login.dto.ts ---
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { trimString } from '../../common/pipes/trim.transform';

export class LoginDto {
  @Transform(trimString)
  @IsEmail()
  email!: string;

  // Do not trim or silently alter passwords
  @IsString()
  @IsNotEmpty()
  password!: string;
}


--- FILE: assignment 3/src\auth\dto\register.dto.ts ---
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { trimString } from '../../common/pipes/trim.transform';

export class RegisterDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(80)
  fullName!: string;

  @Transform(trimString)
  @IsEmail()
  email!: string;

  // Do not trim or silently alter passwords
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, {
    message: 'password must contain at least one letter and one digit',
  })
  password!: string;
}


--- FILE: assignment 3/src\categories\categories.controller.ts ---
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParsePositiveIntPipe } from '../common/pipes/parse-positive-int.pipe';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('categories')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  listActive() {
    return this.categoriesService.listActive();
  }

  @Post()
  @Roles(Role.DISPATCHER)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.DISPATCHER)
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(id, dto);
  }
}


--- FILE: assignment 3/src\categories\categories.module.ts ---
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

@Module({
  imports: [AuthModule, UsersModule],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}


--- FILE: assignment 3/src\categories\categories.service.ts ---
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/storage.tokens';
import { CategoryRecord, FixFlowStore } from '../storage/storage.types';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  async listActive(): Promise<CategoryRecord[]> {
    return this.store.listCategories(true);
  }

  async findById(id: number): Promise<CategoryRecord | undefined> {
    return this.store.findCategoryById(id);
  }

  async create(dto: CreateCategoryDto): Promise<CategoryRecord> {
    const normalizedName = dto.name.trim().toLowerCase();
    return this.store.withLock(`category-name:${normalizedName}`, async () => {
      const existing = await this.store.findCategoryByName(normalizedName);
      if (existing) {
        throw new ConflictException(`Category "${dto.name}" already exists`);
      }
      return this.store.createCategory({
        name: dto.name,
        description: dto.description,
        active: dto.active ?? true,
      });
    });
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<CategoryRecord> {
    if (
      dto.name === undefined &&
      dto.description === undefined &&
      dto.active === undefined
    ) {
      throw new BadRequestException('Update body must not be empty');
    }

    return this.store.withLock(`category:${id}`, async () => {
      const existing = await this.store.findCategoryById(id);
      if (!existing) {
        throw new NotFoundException(`Category #${id} not found`);
      }

      if (dto.name !== undefined) {
        const normalizedName = dto.name.trim().toLowerCase();
        const duplicate = await this.store.findCategoryByName(normalizedName);
        if (duplicate && duplicate.id !== id) {
          throw new ConflictException(`Category "${dto.name}" already exists`);
        }
      }

      const updated = await this.store.updateCategory(id, {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
        ...(dto.active !== undefined ? { active: dto.active } : {}),
      });

      if (!updated) {
        throw new NotFoundException(`Category #${id} not found`);
      }
      return updated;
    });
  }
}


--- FILE: assignment 3/src\categories\dto\create-category.dto.ts ---
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { trimString } from '../../common/pipes/trim.transform';

export class CreateCategoryDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(50)
  name!: string;

  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  description!: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}


--- FILE: assignment 3/src\categories\dto\update-category.dto.ts ---
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { trimString } from '../../common/pipes/trim.transform';

export class UpdateCategoryDto {
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(50)
  name?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  description?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}


--- FILE: assignment 3/src\common\decorators\current-user.decorator.ts ---
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from '../enums/role.enum';

export interface AuthenticatedUser {
  id: number;
  email: string;
  fullName: string;
  role: Role;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthenticatedUser }>();
    return request.user;
  },
);


--- FILE: assignment 3/src\common\decorators\roles.decorator.ts ---
import { SetMetadata } from '@nestjs/common';
import { Role } from '../enums/role.enum';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);


--- FILE: assignment 3/src\common\enums\priority.enum.ts ---
export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}


--- FILE: assignment 3/src\common\enums\request-status.enum.ts ---
export enum RequestStatus {
  OPEN = 'OPEN',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}


--- FILE: assignment 3/src\common\enums\role.enum.ts ---
export enum Role {
  REQUESTER = 'REQUESTER',
  TECHNICIAN = 'TECHNICIAN',
  DISPATCHER = 'DISPATCHER',
}


--- FILE: assignment 3/src\common\guards\jwt-auth.guard.ts ---
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthenticatedUser } from '../decorators/current-user.decorator';
import { UsersService } from '../../users/users.service';
import { JwtPayload } from '../../auth/auth.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger('Lifecycle');

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string; user?: AuthenticatedUser }>();
    const requestId = req.requestId ?? '-';
    this.logger.log(`[${requestId}] Guard(JwtAuthGuard) -> checking Bearer token`);

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      this.logger.warn(
        `[${requestId}] Guard(JwtAuthGuard) -> REJECTED 401 (missing Bearer token); skipping RolesGuard, Interceptor, Pipes, Controller`,
      );
      throw new UnauthorizedException('Missing or invalid authorization token');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      this.logger.warn(
        `[${requestId}] Guard(JwtAuthGuard) -> REJECTED 401 (empty token); skipping RolesGuard, Interceptor, Pipes, Controller`,
      );
      throw new UnauthorizedException('Missing or invalid authorization token');
    }

    try {
      const secret =
        this.configService.get<string>('JWT_SECRET') || 'dev-fixflow-secret-key';
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret,
      });

      const user = await this.usersService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User account no longer exists');
      }

      req.user = {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      };
      this.logger.log(
        `[${requestId}] Guard(JwtAuthGuard) -> PASSED (userId=${user.id}, role=${user.role})`,
      );
      return true;
    } catch {
      this.logger.warn(
        `[${requestId}] Guard(JwtAuthGuard) -> REJECTED 401 (invalid/expired token); skipping RolesGuard, Interceptor, Pipes, Controller`,
      );
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}


--- FILE: assignment 3/src\common\guards\roles.guard.ts ---
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthenticatedUser } from '../decorators/current-user.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../enums/role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger('Lifecycle');

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string; user?: AuthenticatedUser }>();
    const requestId = req.requestId ?? '-';

    if (!requiredRoles || requiredRoles.length === 0) {
      this.logger.log(`[${requestId}] Guard(RolesGuard) -> PASSED (no role restriction)`);
      return true;
    }

    const user = req.user;
    if (!user || !requiredRoles.includes(user.role)) {
      this.logger.warn(
        `[${requestId}] Guard(RolesGuard) -> REJECTED 403 (role=${user?.role ?? 'none'}, required=${requiredRoles.join(',')})`,
      );
      throw new ForbiddenException('You do not have permission to perform this action');
    }

    this.logger.log(
      `[${requestId}] Guard(RolesGuard) -> PASSED (role=${user.role})`,
    );
    return true;
  }
}


--- FILE: assignment 3/src\common\interceptors\response-wrapper.interceptor.ts ---
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';

export interface WrappedResponse<T> {
  success: true;
  data: T;
  requestId: string;
}

@Injectable()
export class ResponseWrapperInterceptor<T>
  implements NestInterceptor<T, WrappedResponse<T>>
{
  private readonly logger = new Logger('Lifecycle');

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<WrappedResponse<T>> {
    const req = context
      .switchToHttp()
      .getRequest<Request & { requestId?: string }>();
    const requestId = req.requestId ?? '-';

    this.logger.log(`[${requestId}] Interceptor(ResponseWrapper) -> before handler`);

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(
            `[${requestId}] Interceptor(ResponseWrapper) -> wrapping success response`,
          );
        },
        error: (err: unknown) => {
          const message = err instanceof Error ? err.message : 'Unknown error';
          this.logger.warn(
            `[${requestId}] Interceptor(ResponseWrapper) -> error propagated without wrapping (${message})`,
          );
        },
      }),
      map((data) => {
        if (
          data &&
          typeof data === 'object' &&
          'success' in data &&
          'requestId' in data
        ) {
          return data as unknown as WrappedResponse<T>;
        }
        return {
          success: true as const,
          data,
          requestId,
        };
      }),
    );
  }
}


--- FILE: assignment 3/src\common\middleware\request-id.middleware.ts ---
import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  private readonly logger = new Logger('Lifecycle');

  use(
    req: Request & { requestId?: string },
    res: Response,
    next: NextFunction,
  ): void {
    const start = Date.now();
    const requestId = randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    this.logger.log(
      `[${requestId}] Middleware(RequestIdMiddleware) -> ${req.method} ${req.originalUrl}`,
    );

    res.on('finish', () => {
      const durationMs = Date.now() - start;
      this.logger.log(
        `[${requestId}] ResponseFinish -> ${req.method} ${req.originalUrl} ${res.statusCode} (${durationMs}ms)`,
      );
    });

    next();
  }
}


--- FILE: assignment 3/src\common\pipes\parse-positive-int.pipe.ts ---
import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  ParseIntPipe,
} from '@nestjs/common';

@Injectable()
export class ParsePositiveIntPipe extends ParseIntPipe {
  async transform(value: string, metadata: ArgumentMetadata): Promise<number> {
    const parsed = await super.transform(value, metadata);
    if (parsed < 1) {
      throw new BadRequestException(`${metadata.data ?? 'id'} must be a positive integer`);
    }
    return parsed;
  }
}


--- FILE: assignment 3/src\common\pipes\trim.transform.ts ---
import { TransformFnParams } from 'class-transformer';

export function trimString({ value }: TransformFnParams): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export function parseOptionalQueryInt({ value }: TransformFnParams): unknown {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      return Number.NaN;
    }
    return Number(trimmed);
  }
  return Number.NaN;
}


--- FILE: assignment 3/src\main.ts ---
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

export async function configureApp(app: import('@nestjs/common').INestApplication) {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  return app;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await configureApp(app);
  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  console.log(`FixFlow API listening on http://localhost:${port}/api`);
}

if (require.main === module) {
  bootstrap();
}


--- FILE: assignment 3/src\reports\reports.controller.ts ---
import { Controller, Get, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ReportsService } from './reports.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  getDashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.getDashboard(user);
  }
}


--- FILE: assignment 3/src\reports\reports.module.ts ---
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [AuthModule, UsersModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}


--- FILE: assignment 3/src\reports\reports.service.ts ---
import { Inject, Injectable } from '@nestjs/common';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';
import { FIXFLOW_STORE } from '../storage/storage.tokens';
import { FixFlowStore, ServiceRequestRecord } from '../storage/storage.types';

@Injectable()
export class ReportsService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  private countByStatus(requests: ServiceRequestRecord[]) {
    const counts: Record<RequestStatus, number> = {
      [RequestStatus.OPEN]: 0,
      [RequestStatus.ASSIGNED]: 0,
      [RequestStatus.IN_PROGRESS]: 0,
      [RequestStatus.RESOLVED]: 0,
      [RequestStatus.CLOSED]: 0,
      [RequestStatus.CANCELLED]: 0,
    };

    for (const r of requests) {
      counts[r.status] += 1;
    }
    return counts;
  }

  async getDashboard(actor: AuthenticatedUser) {
    const allRequests = await this.store.listRequests();

    if (actor.role === Role.REQUESTER) {
      const ownRequests = allRequests.filter((r) => r.requesterId === actor.id);
      return {
        role: Role.REQUESTER,
        totalRequests: ownRequests.length,
        countsByStatus: this.countByStatus(ownRequests),
      };
    }

    if (actor.role === Role.TECHNICIAN) {
      const assignedRequests = allRequests.filter(
        (r) => r.assignedTechnicianId === actor.id,
      );
      const countsByStatus = this.countByStatus(assignedRequests);
      const currentWorkload =
        countsByStatus[RequestStatus.ASSIGNED] +
        countsByStatus[RequestStatus.IN_PROGRESS];

      return {
        role: Role.TECHNICIAN,
        totalAssignedRequests: assignedRequests.length,
        countsByStatus,
        currentWorkload,
      };
    }

    // DISPATCHER: system-wide counts by status & category, workload & ratings per technician
    const [categories, users, allFeedback] = await Promise.all([
      this.store.listCategories(false),
      this.store.listUsers(),
      this.store.listFeedback(),
    ]);

    const countsByStatus = this.countByStatus(allRequests);

    const countsByCategory = categories.map((cat) => ({
      categoryId: cat.id,
      name: cat.name,
      active: cat.active,
      count: allRequests.filter((r) => r.categoryId === cat.id).length,
    }));

    const technicians = users.filter((u) => u.role === Role.TECHNICIAN);
    const technicianStats = technicians.map((tech) => {
      const techRequests = allRequests.filter(
        (r) => r.assignedTechnicianId === tech.id,
      );
      const techStatusCounts = this.countByStatus(techRequests);
      const currentWorkload =
        techStatusCounts[RequestStatus.ASSIGNED] +
        techStatusCounts[RequestStatus.IN_PROGRESS];

      const techFeedback = allFeedback.filter(
        (f) => f.technicianId === tech.id,
      );
      const feedbackCount = techFeedback.length;
      const averageRating =
        feedbackCount === 0
          ? null
          : Math.round(
              (techFeedback.reduce((sum, f) => sum + f.rating, 0) /
                feedbackCount) *
                100,
            ) / 100;

      return {
        technicianId: tech.id,
        fullName: tech.fullName,
        assignedCount: techStatusCounts[RequestStatus.ASSIGNED],
        inProgressCount: techStatusCounts[RequestStatus.IN_PROGRESS],
        currentWorkload,
        feedbackCount,
        averageRating,
      };
    });

    return {
      role: Role.DISPATCHER,
      totalRequests: allRequests.length,
      countsByStatus,
      countsByCategory,
      technicians: technicianStats,
    };
  }
}


--- FILE: assignment 3/src\requests\dto\assign-request.dto.ts ---
import { IsInt, Min } from 'class-validator';

export class AssignRequestDto {
  @IsInt()
  @Min(1)
  technicianId!: number;
}


--- FILE: assignment 3/src\requests\dto\create-feedback.dto.ts ---
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { trimString } from '../../common/pipes/trim.transform';

export class CreateFeedbackDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  comment?: string;
}


--- FILE: assignment 3/src\requests\dto\create-request.dto.ts ---
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Priority } from '../../common/enums/priority.enum';
import { trimString } from '../../common/pipes/trim.transform';

export class CreateRequestDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  title!: string;

  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  description!: string;

  @IsInt()
  @Min(1)
  categoryId!: number;

  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(80)
  building!: string;

  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(30)
  room!: string;

  @IsEnum(Priority)
  priority!: Priority;
}


--- FILE: assignment 3/src\requests\dto\list-requests-query.dto.ts ---
import { Transform } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Priority } from '../../common/enums/priority.enum';
import { RequestStatus } from '../../common/enums/request-status.enum';
import {
  parseOptionalQueryInt,
  trimString,
} from '../../common/pipes/trim.transform';

export class ListRequestsQueryDto {
  @IsOptional()
  @Transform(trimString)
  @IsString()
  search?: string;

  @IsOptional()
  @Transform(parseOptionalQueryInt)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @IsOptional()
  @IsEnum(RequestStatus)
  status?: RequestStatus;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsOptional()
  @Transform(parseOptionalQueryInt)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(parseOptionalQueryInt)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 10;
}


--- FILE: assignment 3/src\requests\dto\reopen-request.dto.ts ---
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { trimString } from '../../common/pipes/trim.transform';

export class ReopenRequestDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  reason!: string;
}


--- FILE: assignment 3/src\requests\dto\resolve-request.dto.ts ---
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { trimString } from '../../common/pipes/trim.transform';

export class ResolveRequestDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  resolutionNote!: string;
}


--- FILE: assignment 3/src\requests\dto\update-request.dto.ts ---
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Priority } from '../../common/enums/priority.enum';
import { trimString } from '../../common/pipes/trim.transform';

export class UpdateRequestDto {
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  title?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  categoryId?: number;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(80)
  building?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(30)
  room?: string;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;
}


--- FILE: assignment 3/src\requests\requests.controller.ts ---
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParsePositiveIntPipe } from '../common/pipes/parse-positive-int.pipe';
import { AssignRequestDto } from './dto/assign-request.dto';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { CreateRequestDto } from './dto/create-request.dto';
import { ListRequestsQueryDto } from './dto/list-requests-query.dto';
import { ReopenRequestDto } from './dto/reopen-request.dto';
import { ResolveRequestDto } from './dto/resolve-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { RequestsService } from './requests.service';

@Controller('requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RequestsController {
  private readonly logger = new Logger('Lifecycle');

  constructor(private readonly requestsService: RequestsService) {}

  @Post()
  @Roles(Role.REQUESTER)
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateRequestDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request & { requestId?: string },
  ) {
    this.logger.log(
      `[${req.requestId ?? '-'}] Controller(RequestsController.create) -> Pipes passed; calling RequestsService.create`,
    );
    return this.requestsService.create(dto, user);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  list(
    @Query() query: ListRequestsQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.list(query, user);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  getDetails(
    @Param('id', ParsePositiveIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.getDetails(id, user);
  }

  @Patch(':id')
  @Roles(Role.REQUESTER)
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() dto: UpdateRequestDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.update(id, dto, user);
  }

  @Post(':id/cancel')
  @Roles(Role.REQUESTER)
  @HttpCode(HttpStatus.OK)
  cancel(
    @Param('id', ParsePositiveIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.cancel(id, user);
  }

  @Post(':id/assign')
  @Roles(Role.DISPATCHER)
  @HttpCode(HttpStatus.OK)
  assign(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() dto: AssignRequestDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.assign(id, dto, user);
  }

  @Post(':id/start')
  @Roles(Role.TECHNICIAN)
  @HttpCode(HttpStatus.OK)
  start(
    @Param('id', ParsePositiveIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.start(id, user);
  }

  @Post(':id/resolve')
  @Roles(Role.TECHNICIAN)
  @HttpCode(HttpStatus.OK)
  resolve(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() dto: ResolveRequestDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.resolve(id, dto, user);
  }

  @Post(':id/close')
  @Roles(Role.REQUESTER)
  @HttpCode(HttpStatus.OK)
  close(
    @Param('id', ParsePositiveIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.close(id, user);
  }

  @Post(':id/reopen')
  @Roles(Role.REQUESTER)
  @HttpCode(HttpStatus.OK)
  reopen(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() dto: ReopenRequestDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.reopen(id, dto, user);
  }

  @Post(':id/feedback')
  @Roles(Role.REQUESTER)
  @HttpCode(HttpStatus.CREATED)
  submitFeedback(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() dto: CreateFeedbackDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.submitFeedback(id, dto, user);
  }
}


--- FILE: assignment 3/src\requests\requests.module.ts ---
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { RequestsController } from './requests.controller';
import { RequestsService } from './requests.service';

@Module({
  imports: [AuthModule, UsersModule],
  controllers: [RequestsController],
  providers: [RequestsService],
  exports: [RequestsService],
})
export class RequestsModule {}


--- FILE: assignment 3/src\requests\requests.service.ts ---
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';
import { FIXFLOW_STORE } from '../storage/storage.tokens';
import { FixFlowStore, ServiceRequestRecord } from '../storage/storage.types';
import { AssignRequestDto } from './dto/assign-request.dto';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { CreateRequestDto } from './dto/create-request.dto';
import { ListRequestsQueryDto } from './dto/list-requests-query.dto';
import { ReopenRequestDto } from './dto/reopen-request.dto';
import { ResolveRequestDto } from './dto/resolve-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';

const MAX_ACTIVE_REQUESTS_PER_REQUESTER = 5;
const MAX_CONCURRENT_JOBS_PER_TECHNICIAN = 3;
const REQUEST_MUTATION_LOCK = 'requests-mutation';

@Injectable()
export class RequestsService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  private isActiveRequest(status: RequestStatus): boolean {
    return (
      status !== RequestStatus.CLOSED && status !== RequestStatus.CANCELLED
    );
  }

  private async ensureActiveCategory(categoryId: number): Promise<void> {
    const category = await this.store.findCategoryById(categoryId);
    if (!category) {
      throw new NotFoundException(`Category #${categoryId} not found`);
    }
    if (!category.active) {
      throw new ConflictException(`Category #${categoryId} is inactive`);
    }
  }

  async create(dto: CreateRequestDto, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      await this.ensureActiveCategory(dto.categoryId);

      const allRequests = await this.store.listRequests();
      const activeCount = allRequests.filter(
        (r) => r.requesterId === actor.id && this.isActiveRequest(r.status),
      ).length;

      if (activeCount >= MAX_ACTIVE_REQUESTS_PER_REQUESTER) {
        throw new ConflictException(
          `Requester already has the maximum of ${MAX_ACTIVE_REQUESTS_PER_REQUESTER} active requests`,
        );
      }

      const created = await this.store.createRequest({
        title: dto.title,
        description: dto.description,
        categoryId: dto.categoryId,
        building: dto.building,
        room: dto.room,
        priority: dto.priority,
        status: RequestStatus.OPEN,
        requesterId: actor.id,
        assignedTechnicianId: null,
        assignedAt: null,
        resolutionNote: null,
        resolvedByTechnicianId: null,
        resolvedAt: null,
        closedAt: null,
      });

      await this.store.appendHistory({
        requestId: created.id,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: actor.id,
        timestamp: created.createdAt,
        note: 'Request created',
      });

      return created;
    });
  }

  async list(query: ListRequestsQueryDto, actor: AuthenticatedUser) {
    const allRequests = await this.store.listRequests();

    let scoped: ServiceRequestRecord[];
    if (actor.role === Role.REQUESTER) {
      scoped = allRequests.filter((r) => r.requesterId === actor.id);
    } else if (actor.role === Role.TECHNICIAN) {
      scoped = allRequests.filter((r) => r.assignedTechnicianId === actor.id);
    } else {
      scoped = allRequests;
    }

    const searchTerm = query.search?.trim().toLowerCase();
    const filtered = scoped.filter((r) => {
      if (searchTerm && !r.title.toLowerCase().includes(searchTerm)) {
        return false;
      }
      if (query.categoryId !== undefined && r.categoryId !== query.categoryId) {
        return false;
      }
      if (query.status !== undefined && r.status !== query.status) {
        return false;
      }
      if (query.priority !== undefined && r.priority !== query.priority) {
        return false;
      }
      return true;
    });

    filtered.sort(
      (a, b) =>
        b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id,
    );

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const total = filtered.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async getDetails(id: number, actor: AuthenticatedUser) {
    const request = await this.store.findRequestById(id);
    if (!request) {
      throw new NotFoundException(`Request #${id} not found`);
    }

    if (actor.role === Role.REQUESTER && request.requesterId !== actor.id) {
      throw new ForbiddenException('You can only view your own requests');
    }
    if (
      actor.role === Role.TECHNICIAN &&
      request.assignedTechnicianId !== actor.id
    ) {
      throw new ForbiddenException('You can only view requests assigned to you');
    }

    const [history, feedback, technician] = await Promise.all([
      this.store.listHistoryByRequestId(id),
      this.store.findFeedbackByRequestId(id),
      request.assignedTechnicianId
        ? this.store.findUserById(request.assignedTechnicianId)
        : Promise.resolve(undefined),
    ]);

    return {
      request,
      assignment: request.assignedTechnicianId
        ? {
            technicianId: request.assignedTechnicianId,
            technicianName: technician?.fullName ?? null,
            assignedAt: request.assignedAt,
          }
        : null,
      history,
      feedback: feedback ?? null,
    };
  }

  async update(id: number, dto: UpdateRequestDto, actor: AuthenticatedUser) {
    if (
      dto.title === undefined &&
      dto.description === undefined &&
      dto.categoryId === undefined &&
      dto.building === undefined &&
      dto.room === undefined &&
      dto.priority === undefined
    ) {
      throw new BadRequestException('Update body must not be empty');
    }

    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException('You can only edit your own requests');
      }

      if (request.status !== RequestStatus.OPEN) {
        throw new ConflictException(
          `Only OPEN requests can be edited (current status: ${request.status})`,
        );
      }

      if (dto.categoryId !== undefined) {
        await this.ensureActiveCategory(dto.categoryId);
      }

      const updated = await this.store.updateRequest(id, {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.building !== undefined ? { building: dto.building } : {}),
        ...(dto.room !== undefined ? { room: dto.room } : {}),
        ...(dto.priority !== undefined ? { priority: dto.priority } : {}),
      });

      return updated!;
    });
  }

  async cancel(id: number, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException('You can only cancel your own requests');
      }

      if (request.status !== RequestStatus.OPEN) {
        throw new ConflictException(
          `Only OPEN requests can be cancelled (current status: ${request.status})`,
        );
      }

      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.CANCELLED,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.CANCELLED,
        actorId: actor.id,
        timestamp: new Date(),
        note: 'Cancelled by requester',
      });

      return updated!;
    });
  }

  async assign(id: number, dto: AssignRequestDto, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.status !== RequestStatus.OPEN) {
        throw new ConflictException(
          `Only OPEN requests can be assigned (current status: ${request.status})`,
        );
      }

      const technician = await this.store.findUserById(dto.technicianId);
      if (!technician) {
        throw new NotFoundException(
          `Technician #${dto.technicianId} not found`,
        );
      }

      if (technician.role !== Role.TECHNICIAN) {
        throw new BadRequestException(
          `User #${dto.technicianId} is not a technician`,
        );
      }

      if (!technician.supportedCategoryIds.includes(request.categoryId)) {
        throw new BadRequestException(
          `Technician #${dto.technicianId} does not support category #${request.categoryId}`,
        );
      }

      const allRequests = await this.store.listRequests();
      const technicianWorkload = allRequests.filter(
        (r) =>
          r.assignedTechnicianId === technician.id &&
          (r.status === RequestStatus.ASSIGNED ||
            r.status === RequestStatus.IN_PROGRESS),
      ).length;

      if (technicianWorkload >= MAX_CONCURRENT_JOBS_PER_TECHNICIAN) {
        throw new ConflictException(
          `Technician #${technician.id} already has ${MAX_CONCURRENT_JOBS_PER_TECHNICIAN} active jobs`,
        );
      }

      const now = new Date();
      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.ASSIGNED,
        assignedTechnicianId: technician.id,
        assignedAt: now,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: actor.id,
        timestamp: now,
        note: `Assigned to technician #${technician.id}`,
      });

      return updated!;
    });
  }

  async start(id: number, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.assignedTechnicianId !== actor.id) {
        throw new ForbiddenException(
          'Only the assigned technician can start this request',
        );
      }

      if (request.status !== RequestStatus.ASSIGNED) {
        throw new ConflictException(
          `Only ASSIGNED requests can be started (current status: ${request.status})`,
        );
      }

      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.IN_PROGRESS,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: actor.id,
        timestamp: new Date(),
        note: null,
      });

      return updated!;
    });
  }

  async resolve(id: number, dto: ResolveRequestDto, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.assignedTechnicianId !== actor.id) {
        throw new ForbiddenException(
          'Only the assigned technician can resolve this request',
        );
      }

      if (request.status !== RequestStatus.IN_PROGRESS) {
        throw new ConflictException(
          `Only IN_PROGRESS requests can be resolved (current status: ${request.status})`,
        );
      }

      const now = new Date();
      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.RESOLVED,
        resolutionNote: dto.resolutionNote,
        resolvedByTechnicianId: actor.id,
        resolvedAt: now,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.IN_PROGRESS,
        newStatus: RequestStatus.RESOLVED,
        actorId: actor.id,
        timestamp: now,
        note: dto.resolutionNote,
      });

      return updated!;
    });
  }

  async close(id: number, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException(
          'Only the owning requester can close this request',
        );
      }

      if (request.status !== RequestStatus.RESOLVED) {
        throw new ConflictException(
          `Only RESOLVED requests can be closed (current status: ${request.status})`,
        );
      }

      const now = new Date();
      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.CLOSED,
        closedAt: now,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.RESOLVED,
        newStatus: RequestStatus.CLOSED,
        actorId: actor.id,
        timestamp: now,
        note: 'Requester confirmed completion',
      });

      return updated!;
    });
  }

  async reopen(id: number, dto: ReopenRequestDto, actor: AuthenticatedUser) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException(
          'Only the owning requester can reopen this request',
        );
      }

      if (request.status !== RequestStatus.RESOLVED) {
        throw new ConflictException(
          `Only RESOLVED requests can be reopened (current status: ${request.status})`,
        );
      }

      const allRequests = await this.store.listRequests();
      const otherActiveCount = allRequests.filter(
        (r) =>
          r.id !== id &&
          r.requesterId === actor.id &&
          this.isActiveRequest(r.status),
      ).length;

      if (otherActiveCount >= MAX_ACTIVE_REQUESTS_PER_REQUESTER) {
        throw new ConflictException(
          `Cannot reopen: requester already has ${MAX_ACTIVE_REQUESTS_PER_REQUESTER} other active requests`,
        );
      }

      const updated = await this.store.updateRequest(id, {
        status: RequestStatus.OPEN,
        assignedTechnicianId: null,
        assignedAt: null,
        resolutionNote: null,
        resolvedByTechnicianId: null,
        resolvedAt: null,
      });

      await this.store.appendHistory({
        requestId: id,
        oldStatus: RequestStatus.RESOLVED,
        newStatus: RequestStatus.OPEN,
        actorId: actor.id,
        timestamp: new Date(),
        note: dto.reason,
      });

      return updated!;
    });
  }

  async submitFeedback(
    id: number,
    dto: CreateFeedbackDto,
    actor: AuthenticatedUser,
  ) {
    return this.store.withLock(REQUEST_MUTATION_LOCK, async () => {
      const request = await this.store.findRequestById(id);
      if (!request) {
        throw new NotFoundException(`Request #${id} not found`);
      }

      if (request.requesterId !== actor.id) {
        throw new ForbiddenException(
          'Only the owning requester can submit feedback',
        );
      }

      if (request.status !== RequestStatus.CLOSED) {
        throw new ConflictException(
          `Feedback can only be submitted for CLOSED requests (current status: ${request.status})`,
        );
      }

      const existing = await this.store.findFeedbackByRequestId(id);
      if (existing) {
        throw new ConflictException(
          `Feedback has already been submitted for request #${id}`,
        );
      }

      if (!request.resolvedByTechnicianId) {
        throw new ConflictException(
          `Request #${id} has no attributed resolving technician`,
        );
      }

      return this.store.createFeedback({
        requestId: id,
        requesterId: actor.id,
        technicianId: request.resolvedByTechnicianId,
        rating: dto.rating,
        comment: dto.comment ?? null,
      });
    });
  }
}


--- FILE: assignment 3/src\seed.ts ---
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DatabaseFixFlowStore } from './storage/database-fixflow.store';

async function runSeed() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });

  const store = app.get(DatabaseFixFlowStore);
  await store.reset(true);

  const [users, categories, requests] = await Promise.all([
    store.listUsers(),
    store.listCategories(false),
    store.listRequests(),
  ]);

  console.log('FixFlow PostgreSQL database seed completed:');
  console.log(`- Users: ${users.length} (2 requesters, 3 technicians, 1 dispatcher)`);
  console.log(`- Categories: ${categories.length} (${categories.map((c) => c.name).join(', ')})`);
  console.log(`- Representative Requests: ${requests.length}`);
  console.log('Demo password for all seeded accounts: FixFlow123');
  console.log('Seeded accounts:');
  for (const u of users) {
    console.log(`  * [${u.role}] ${u.email} (id=${u.id})`);
  }

  await app.close();
}

runSeed();


--- FILE: assignment 3/src\storage\database-fixflow.store.ts ---
import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { Priority } from '../common/enums/priority.enum';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';
import { CategoryEntity } from './entities/category.entity';
import { FeedbackEntity } from './entities/feedback.entity';
import { ServiceRequestEntity } from './entities/service-request.entity';
import { StatusHistoryEntity } from './entities/status-history.entity';
import { UserEntity } from './entities/user.entity';
import {
  CategoryRecord,
  FeedbackRecord,
  FixFlowStore,
  ServiceRequestRecord,
  StatusHistoryRecord,
  UserRecord,
} from './storage.types';

@Injectable()
export class DatabaseFixFlowStore implements FixFlowStore, OnModuleInit {
  private readonly locks = new Map<string, Promise<void>>();

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(CategoryEntity)
    private readonly categoryRepo: Repository<CategoryEntity>,
    @InjectRepository(ServiceRequestEntity)
    private readonly requestRepo: Repository<ServiceRequestEntity>,
    @InjectRepository(StatusHistoryEntity)
    private readonly historyRepo: Repository<StatusHistoryEntity>,
    @InjectRepository(FeedbackEntity)
    private readonly feedbackRepo: Repository<FeedbackEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.userRepo.count();
    if (count === 0) {
      await this.seed();
    }
  }

  async withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const previous = this.locks.get(key) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>((resolve) => {
      release = resolve;
    });
    const tail = previous.then(() => current);
    this.locks.set(key, tail);

    await previous;
    try {
      return await fn();
    } finally {
      release();
      if (this.locks.get(key) === tail) {
        this.locks.delete(key);
      }
    }
  }

  async reset(withSeed = true): Promise<void> {
    await this.dataSource.query(
      'TRUNCATE TABLE feedback, status_history, service_requests, categories, users RESTART IDENTITY CASCADE',
    );

    if (withSeed) {
      await this.seed();
    }
  }

  private async seed(): Promise<void> {
    const passwordHash = bcrypt.hashSync('FixFlow123', 8);
    const baseTime = new Date('2026-11-01T09:00:00.000Z');

    // Seed 4 Categories
    await this.categoryRepo.save([
      this.categoryRepo.create({
        name: 'Electrical',
        description:
          'Power outlets, lighting fixtures, circuit breakers, and wiring issues',
        active: true,
        createdAt: baseTime,
        updatedAt: baseTime,
      }),
      this.categoryRepo.create({
        name: 'Plumbing',
        description:
          'Water leaks, clogged drains, restroom fixtures, and pipe repairs',
        active: true,
        createdAt: baseTime,
        updatedAt: baseTime,
      }),
      this.categoryRepo.create({
        name: 'IT Support',
        description:
          'Classroom projectors, campus Wi-Fi, lab computers, and AV systems',
        active: true,
        createdAt: baseTime,
        updatedAt: baseTime,
      }),
      this.categoryRepo.create({
        name: 'Furniture',
        description:
          'Desks, chairs, whiteboards, doors, and classroom fixtures',
        active: true,
        createdAt: baseTime,
        updatedAt: baseTime,
      }),
    ]);

    // Seed 6 Users: 2 requesters, 3 technicians, 1 dispatcher
    await this.userRepo.save([
      this.userRepo.create({
        fullName: 'Amina Khan',
        email: 'requester1@fixflow.edu',
        passwordHash,
        role: Role.REQUESTER,
        supportedCategoryIds: [],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Bilal Ahmed',
        email: 'requester2@fixflow.edu',
        passwordHash,
        role: Role.REQUESTER,
        supportedCategoryIds: [],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Usman Tariq',
        email: 'tech1@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [1, 2],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Sara Malik',
        email: 'tech2@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [3],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Hamza Raza',
        email: 'tech3@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [1, 3, 4],
        createdAt: baseTime,
      }),
      this.userRepo.create({
        fullName: 'Zainab Siddiqui',
        email: 'dispatcher@fixflow.edu',
        passwordHash,
        role: Role.DISPATCHER,
        supportedCategoryIds: [],
        createdAt: baseTime,
      }),
    ]);

    // Seed 3 Representative Requests
    const t1 = new Date('2026-11-10T10:00:00.000Z');
    const t2 = new Date('2026-11-11T11:00:00.000Z');
    const t3 = new Date('2026-11-12T12:00:00.000Z');

    await this.requestRepo.save([
      this.requestRepo.create({
        title: 'Flickering ceiling lights in Lab 204',
        description:
          'Two fluorescent tube lights near the whiteboard flicker continuously during lectures.',
        categoryId: 1,
        building: 'Academic Block A',
        room: '204',
        priority: Priority.MEDIUM,
        status: RequestStatus.OPEN,
        requesterId: 1,
        assignedTechnicianId: null,
        assignedAt: null,
        resolutionNote: null,
        resolvedByTechnicianId: null,
        resolvedAt: null,
        closedAt: null,
        createdAt: t1,
        updatedAt: t1,
      }),
      this.requestRepo.create({
        title: 'Projector HDMI port not detecting laptop',
        description:
          'The ceiling projector in Auditorium 1 shows No Signal when connected via the podium HDMI cable.',
        categoryId: 3,
        building: 'Main Auditorium',
        room: 'AUD-1',
        priority: Priority.HIGH,
        status: RequestStatus.IN_PROGRESS,
        requesterId: 2,
        assignedTechnicianId: 4,
        assignedAt: new Date('2026-11-11T11:30:00.000Z'),
        resolutionNote: null,
        resolvedByTechnicianId: null,
        resolvedAt: null,
        closedAt: null,
        createdAt: t2,
        updatedAt: new Date('2026-11-11T12:00:00.000Z'),
      }),
      this.requestRepo.create({
        title: 'Leaking sink pipe in ground floor washroom',
        description:
          'Water is dripping steadily from the P-trap under the second sink in the ground floor washroom.',
        categoryId: 2,
        building: 'Engineering Block B',
        room: 'G-05',
        priority: Priority.HIGH,
        status: RequestStatus.CLOSED,
        requesterId: 2,
        assignedTechnicianId: 3,
        assignedAt: new Date('2026-11-12T12:15:00.000Z'),
        resolutionNote:
          'Replaced worn P-trap washer and tightened compression nut; tested for leaks.',
        resolvedByTechnicianId: 3,
        resolvedAt: new Date('2026-11-12T14:00:00.000Z'),
        closedAt: new Date('2026-11-12T15:00:00.000Z'),
        createdAt: t3,
        updatedAt: new Date('2026-11-12T15:00:00.000Z'),
      }),
    ]);

    await this.historyRepo.save([
      this.historyRepo.create({
        requestId: 1,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 1,
        timestamp: t1,
        note: 'Request created',
      }),
      this.historyRepo.create({
        requestId: 2,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 2,
        timestamp: t2,
        note: 'Request created',
      }),
      this.historyRepo.create({
        requestId: 2,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: 6,
        timestamp: new Date('2026-11-11T11:30:00.000Z'),
        note: 'Assigned to technician #4',
      }),
      this.historyRepo.create({
        requestId: 2,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: 4,
        timestamp: new Date('2026-11-11T12:00:00.000Z'),
        note: null,
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 2,
        timestamp: t3,
        note: 'Request created',
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: 6,
        timestamp: new Date('2026-11-12T12:15:00.000Z'),
        note: 'Assigned to technician #3',
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: 3,
        timestamp: new Date('2026-11-12T12:30:00.000Z'),
        note: null,
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: RequestStatus.IN_PROGRESS,
        newStatus: RequestStatus.RESOLVED,
        actorId: 3,
        timestamp: new Date('2026-11-12T14:00:00.000Z'),
        note: 'Replaced worn P-trap washer and tightened compression nut; tested for leaks.',
      }),
      this.historyRepo.create({
        requestId: 3,
        oldStatus: RequestStatus.RESOLVED,
        newStatus: RequestStatus.CLOSED,
        actorId: 2,
        timestamp: new Date('2026-11-12T15:00:00.000Z'),
        note: 'Requester confirmed completion',
      }),
    ]);

    await this.feedbackRepo.save(
      this.feedbackRepo.create({
        requestId: 3,
        requesterId: 2,
        technicianId: 3,
        rating: 5,
        comment: 'Fixed promptly and cleanly.',
        createdAt: new Date('2026-11-12T15:10:00.000Z'),
      }),
    );
  }

  // Users
  async findUserByEmail(normalizedEmail: string): Promise<UserRecord | undefined> {
    const found = await this.userRepo.findOne({ where: { email: normalizedEmail } });
    return found ?? undefined;
  }

  async findUserById(id: number): Promise<UserRecord | undefined> {
    const found = await this.userRepo.findOne({ where: { id } });
    return found ?? undefined;
  }

  async listUsers(): Promise<UserRecord[]> {
    return this.userRepo.find({ order: { id: 'ASC' } });
  }

  async createUser(
    data: Omit<UserRecord, 'id' | 'createdAt'>,
  ): Promise<UserRecord> {
    const entity = this.userRepo.create(data);
    return this.userRepo.save(entity);
  }

  // Categories
  async findCategoryById(id: number): Promise<CategoryRecord | undefined> {
    const found = await this.categoryRepo.findOne({ where: { id } });
    return found ?? undefined;
  }

  async findCategoryByName(
    normalizedName: string,
  ): Promise<CategoryRecord | undefined> {
    const all = await this.categoryRepo.find();
    return all.find((c) => c.name.trim().toLowerCase() === normalizedName);
  }

  async listCategories(activeOnly = false): Promise<CategoryRecord[]> {
    if (activeOnly) {
      return this.categoryRepo.find({
        where: { active: true },
        order: { id: 'ASC' },
      });
    }
    return this.categoryRepo.find({ order: { id: 'ASC' } });
  }

  async createCategory(
    data: Omit<CategoryRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<CategoryRecord> {
    const entity = this.categoryRepo.create(data);
    return this.categoryRepo.save(entity);
  }

  async updateCategory(
    id: number,
    patch: Partial<Pick<CategoryRecord, 'name' | 'description' | 'active'>>,
  ): Promise<CategoryRecord | undefined> {
    const existing = await this.categoryRepo.findOne({ where: { id } });
    if (!existing) return undefined;
    Object.assign(existing, patch);
    return this.categoryRepo.save(existing);
  }

  // Service Requests
  async findRequestById(id: number): Promise<ServiceRequestRecord | undefined> {
    const found = await this.requestRepo.findOne({ where: { id } });
    return found ?? undefined;
  }

  async listRequests(): Promise<ServiceRequestRecord[]> {
    return this.requestRepo.find();
  }

  async createRequest(
    data: Omit<ServiceRequestRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ServiceRequestRecord> {
    const entity = this.requestRepo.create(data);
    return this.requestRepo.save(entity);
  }

  async updateRequest(
    id: number,
    patch: Partial<Omit<ServiceRequestRecord, 'id' | 'createdAt'>>,
  ): Promise<ServiceRequestRecord | undefined> {
    const existing = await this.requestRepo.findOne({ where: { id } });
    if (!existing) return undefined;
    Object.assign(existing, patch);
    return this.requestRepo.save(existing);
  }

  // Status History
  async appendHistory(
    data: Omit<StatusHistoryRecord, 'id'>,
  ): Promise<StatusHistoryRecord> {
    const entity = this.historyRepo.create(data);
    return this.historyRepo.save(entity);
  }

  async listHistoryByRequestId(requestId: number): Promise<StatusHistoryRecord[]> {
    return this.historyRepo.find({
      where: { requestId },
      order: { timestamp: 'ASC', id: 'ASC' },
    });
  }

  // Feedback
  async findFeedbackByRequestId(
    requestId: number,
  ): Promise<FeedbackRecord | undefined> {
    const found = await this.feedbackRepo.findOne({ where: { requestId } });
    return found ?? undefined;
  }

  async listFeedback(): Promise<FeedbackRecord[]> {
    return this.feedbackRepo.find();
  }

  async createFeedback(
    data: Omit<FeedbackRecord, 'id' | 'createdAt'>,
  ): Promise<FeedbackRecord> {
    const entity = this.feedbackRepo.create(data);
    return this.feedbackRepo.save(entity);
  }
}


--- FILE: assignment 3/src\storage\entities\category.entity.ts ---
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('categories')
export class CategoryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  name!: string;

  @Column({ type: 'varchar', length: 300 })
  description!: string;

  @Column({ type: 'boolean', default: true })
  active!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}


--- FILE: assignment 3/src\storage\entities\feedback.entity.ts ---
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('feedback')
export class FeedbackEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int', unique: true })
  requestId!: number;

  @Column({ type: 'int' })
  requesterId!: number;

  @Column({ type: 'int' })
  technicianId!: number;

  @Column({ type: 'int' })
  rating!: number;

  @Column({ type: 'text', nullable: true })
  comment!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}


--- FILE: assignment 3/src\storage\entities\service-request.entity.ts ---
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Priority } from '../../common/enums/priority.enum';
import { RequestStatus } from '../../common/enums/request-status.enum';

@Entity('service_requests')
export class ServiceRequestEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'int' })
  categoryId!: number;

  @Column({ type: 'varchar', length: 80 })
  building!: string;

  @Column({ type: 'varchar', length: 30 })
  room!: string;

  @Column({ type: 'varchar', length: 20 })
  priority!: Priority;

  @Column({ type: 'varchar', length: 30 })
  status!: RequestStatus;

  @Column({ type: 'int' })
  requesterId!: number;

  @Column({ type: 'int', nullable: true })
  assignedTechnicianId!: number | null;

  @Column({ type: 'timestamp', nullable: true })
  assignedAt!: Date | null;

  @Column({ type: 'text', nullable: true })
  resolutionNote!: string | null;

  @Column({ type: 'int', nullable: true })
  resolvedByTechnicianId!: number | null;

  @Column({ type: 'timestamp', nullable: true })
  resolvedAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  closedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}


--- FILE: assignment 3/src\storage\entities\status-history.entity.ts ---
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { RequestStatus } from '../../common/enums/request-status.enum';

@Entity('status_history')
export class StatusHistoryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  requestId!: number;

  @Column({ type: 'varchar', length: 30, nullable: true })
  oldStatus!: RequestStatus | null;

  @Column({ type: 'varchar', length: 30 })
  newStatus!: RequestStatus;

  @Column({ type: 'int' })
  actorId!: number;

  @Column({ type: 'timestamp' })
  timestamp!: Date;

  @Column({ type: 'text', nullable: true })
  note!: string | null;
}


--- FILE: assignment 3/src\storage\entities\user.entity.ts ---
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../../common/enums/role.enum';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 80 })
  fullName!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 30 })
  role!: Role;

  @Column({ type: 'simple-json' })
  supportedCategoryIds!: number[];

  @CreateDateColumn()
  createdAt!: Date;
}


--- FILE: assignment 3/src\storage\in-memory-fixflow.store.ts ---
import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Priority } from '../common/enums/priority.enum';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';
import {
  CategoryRecord,
  FeedbackRecord,
  FixFlowStore,
  ServiceRequestRecord,
  StatusHistoryRecord,
  UserRecord,
} from './storage.types';

@Injectable()
export class InMemoryFixFlowStore implements FixFlowStore {
  private users: UserRecord[] = [];
  private categories: CategoryRecord[] = [];
  private requests: ServiceRequestRecord[] = [];
  private history: StatusHistoryRecord[] = [];
  private feedback: FeedbackRecord[] = [];

  private nextUserId = 1;
  private nextCategoryId = 1;
  private nextRequestId = 1;
  private nextHistoryId = 1;
  private nextFeedbackId = 1;

  private readonly locks = new Map<string, Promise<void>>();

  constructor() {
    this.seed();
  }

  async withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const previous = this.locks.get(key) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>((resolve) => {
      release = resolve;
    });
    const tail = previous.then(() => current);
    this.locks.set(key, tail);

    await previous;
    try {
      return await fn();
    } finally {
      release();
      if (this.locks.get(key) === tail) {
        this.locks.delete(key);
      }
    }
  }

  reset(withSeed = true): void {
    this.users = [];
    this.categories = [];
    this.requests = [];
    this.history = [];
    this.feedback = [];

    this.nextUserId = 1;
    this.nextCategoryId = 1;
    this.nextRequestId = 1;
    this.nextHistoryId = 1;
    this.nextFeedbackId = 1;

    if (withSeed) {
      this.seed();
    }
  }

  private seed(): void {
    const passwordHash = bcrypt.hashSync('FixFlow123', 8);
    const baseTime = new Date('2026-11-01T09:00:00.000Z');

    // Seed Categories (4 required)
    const seededCategories: Array<
      Omit<CategoryRecord, 'id' | 'createdAt' | 'updatedAt'>
    > = [
      {
        name: 'Electrical',
        description:
          'Power outlets, lighting fixtures, circuit breakers, and wiring issues',
        active: true,
      },
      {
        name: 'Plumbing',
        description:
          'Water leaks, clogged drains, restroom fixtures, and pipe repairs',
        active: true,
      },
      {
        name: 'IT Support',
        description:
          'Classroom projectors, campus Wi-Fi, lab computers, and AV systems',
        active: true,
      },
      {
        name: 'Furniture',
        description:
          'Desks, chairs, whiteboards, doors, and classroom fixtures',
        active: true,
      },
    ];

    for (const cat of seededCategories) {
      this.categories.push({
        id: this.nextCategoryId++,
        ...cat,
        createdAt: new Date(baseTime),
        updatedAt: new Date(baseTime),
      });
    }

    // Seed Users: 2 requesters, 3 technicians, 1 dispatcher
    const seededUsers: Array<Omit<UserRecord, 'id' | 'createdAt'>> = [
      {
        fullName: 'Amina Khan',
        email: 'requester1@fixflow.edu',
        passwordHash,
        role: Role.REQUESTER,
        supportedCategoryIds: [],
      },
      {
        fullName: 'Bilal Ahmed',
        email: 'requester2@fixflow.edu',
        passwordHash,
        role: Role.REQUESTER,
        supportedCategoryIds: [],
      },
      {
        fullName: 'Usman Tariq',
        email: 'tech1@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [1, 2],
      },
      {
        fullName: 'Sara Malik',
        email: 'tech2@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [3],
      },
      {
        fullName: 'Hamza Raza',
        email: 'tech3@fixflow.edu',
        passwordHash,
        role: Role.TECHNICIAN,
        supportedCategoryIds: [1, 3, 4],
      },
      {
        fullName: 'Zainab Siddiqui',
        email: 'dispatcher@fixflow.edu',
        passwordHash,
        role: Role.DISPATCHER,
        supportedCategoryIds: [],
      },
    ];

    for (const user of seededUsers) {
      this.users.push({
        id: this.nextUserId++,
        ...user,
        createdAt: new Date(baseTime),
      });
    }

    // Seed Representative Requests
    const t1 = new Date('2026-11-10T10:00:00.000Z');
    const t2 = new Date('2026-11-11T11:00:00.000Z');
    const t3 = new Date('2026-11-12T12:00:00.000Z');

    // Request 1: OPEN (requester1, Electrical)
    this.requests.push({
      id: this.nextRequestId++,
      title: 'Flickering ceiling lights in Lab 204',
      description:
        'Two fluorescent tube lights near the whiteboard flicker continuously during lectures.',
      categoryId: 1,
      building: 'Academic Block A',
      room: '204',
      priority: Priority.MEDIUM,
      status: RequestStatus.OPEN,
      requesterId: 1,
      assignedTechnicianId: null,
      assignedAt: null,
      resolutionNote: null,
      resolvedByTechnicianId: null,
      resolvedAt: null,
      closedAt: null,
      createdAt: t1,
      updatedAt: t1,
    });
    this.history.push({
      id: this.nextHistoryId++,
      requestId: 1,
      oldStatus: null,
      newStatus: RequestStatus.OPEN,
      actorId: 1,
      timestamp: t1,
      note: 'Request created',
    });

    // Request 2: IN_PROGRESS (requester2, IT Support, assigned to tech2 id=4)
    this.requests.push({
      id: this.nextRequestId++,
      title: 'Projector HDMI port not detecting laptop',
      description:
        'The ceiling projector in Auditorium 1 shows No Signal when connected via the podium HDMI cable.',
      categoryId: 3,
      building: 'Main Auditorium',
      room: 'AUD-1',
      priority: Priority.HIGH,
      status: RequestStatus.IN_PROGRESS,
      requesterId: 2,
      assignedTechnicianId: 4,
      assignedAt: new Date('2026-11-11T11:30:00.000Z'),
      resolutionNote: null,
      resolvedByTechnicianId: null,
      resolvedAt: null,
      closedAt: null,
      createdAt: t2,
      updatedAt: new Date('2026-11-11T12:00:00.000Z'),
    });
    this.history.push(
      {
        id: this.nextHistoryId++,
        requestId: 2,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 2,
        timestamp: t2,
        note: 'Request created',
      },
      {
        id: this.nextHistoryId++,
        requestId: 2,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: 6,
        timestamp: new Date('2026-11-11T11:30:00.000Z'),
        note: 'Assigned to technician #4',
      },
      {
        id: this.nextHistoryId++,
        requestId: 2,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: 4,
        timestamp: new Date('2026-11-11T12:00:00.000Z'),
        note: null,
      },
    );

    // Request 3: CLOSED with feedback (requester2, Plumbing, resolved by tech1 id=3)
    this.requests.push({
      id: this.nextRequestId++,
      title: 'Leaking sink pipe in ground floor washroom',
      description:
        'Water is dripping steadily from the P-trap under the second sink in the ground floor washroom.',
      categoryId: 2,
      building: 'Engineering Block B',
      room: 'G-05',
      priority: Priority.HIGH,
      status: RequestStatus.CLOSED,
      requesterId: 2,
      assignedTechnicianId: 3,
      assignedAt: new Date('2026-11-12T12:15:00.000Z'),
      resolutionNote:
        'Replaced worn P-trap washer and tightened compression nut; tested for leaks.',
      resolvedByTechnicianId: 3,
      resolvedAt: new Date('2026-11-12T14:00:00.000Z'),
      closedAt: new Date('2026-11-12T15:00:00.000Z'),
      createdAt: t3,
      updatedAt: new Date('2026-11-12T15:00:00.000Z'),
    });
    this.history.push(
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: null,
        newStatus: RequestStatus.OPEN,
        actorId: 2,
        timestamp: t3,
        note: 'Request created',
      },
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: RequestStatus.OPEN,
        newStatus: RequestStatus.ASSIGNED,
        actorId: 6,
        timestamp: new Date('2026-11-12T12:15:00.000Z'),
        note: 'Assigned to technician #3',
      },
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: RequestStatus.ASSIGNED,
        newStatus: RequestStatus.IN_PROGRESS,
        actorId: 3,
        timestamp: new Date('2026-11-12T12:30:00.000Z'),
        note: null,
      },
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: RequestStatus.IN_PROGRESS,
        newStatus: RequestStatus.RESOLVED,
        actorId: 3,
        timestamp: new Date('2026-11-12T14:00:00.000Z'),
        note: 'Replaced worn P-trap washer and tightened compression nut; tested for leaks.',
      },
      {
        id: this.nextHistoryId++,
        requestId: 3,
        oldStatus: RequestStatus.RESOLVED,
        newStatus: RequestStatus.CLOSED,
        actorId: 2,
        timestamp: new Date('2026-11-12T15:00:00.000Z'),
        note: 'Requester confirmed completion',
      },
    );
    this.feedback.push({
      id: this.nextFeedbackId++,
      requestId: 3,
      requesterId: 2,
      technicianId: 3,
      rating: 5,
      comment: 'Fixed promptly and cleanly.',
      createdAt: new Date('2026-11-12T15:10:00.000Z'),
    });
  }

  async findUserByEmail(normalizedEmail: string): Promise<UserRecord | undefined> {
    const found = this.users.find((u) => u.email === normalizedEmail);
    return found ? { ...found, supportedCategoryIds: [...found.supportedCategoryIds] } : undefined;
  }

  async findUserById(id: number): Promise<UserRecord | undefined> {
    const found = this.users.find((u) => u.id === id);
    return found ? { ...found, supportedCategoryIds: [...found.supportedCategoryIds] } : undefined;
  }

  async listUsers(): Promise<UserRecord[]> {
    return this.users.map((u) => ({
      ...u,
      supportedCategoryIds: [...u.supportedCategoryIds],
    }));
  }

  async createUser(
    data: Omit<UserRecord, 'id' | 'createdAt'>,
  ): Promise<UserRecord> {
    const record: UserRecord = {
      id: this.nextUserId++,
      ...data,
      supportedCategoryIds: [...data.supportedCategoryIds],
      createdAt: new Date(),
    };
    this.users.push(record);
    return { ...record, supportedCategoryIds: [...record.supportedCategoryIds] };
  }

  async findCategoryById(id: number): Promise<CategoryRecord | undefined> {
    const found = this.categories.find((c) => c.id === id);
    return found ? { ...found } : undefined;
  }

  async findCategoryByName(
    normalizedName: string,
  ): Promise<CategoryRecord | undefined> {
    const found = this.categories.find(
      (c) => c.name.trim().toLowerCase() === normalizedName,
    );
    return found ? { ...found } : undefined;
  }

  async listCategories(activeOnly = false): Promise<CategoryRecord[]> {
    return this.categories
      .filter((c) => (!activeOnly ? true : c.active))
      .map((c) => ({ ...c }));
  }

  async createCategory(
    data: Omit<CategoryRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<CategoryRecord> {
    const now = new Date();
    const record: CategoryRecord = {
      id: this.nextCategoryId++,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    this.categories.push(record);
    return { ...record };
  }

  async updateCategory(
    id: number,
    patch: Partial<Pick<CategoryRecord, 'name' | 'description' | 'active'>>,
  ): Promise<CategoryRecord | undefined> {
    const idx = this.categories.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    const updated: CategoryRecord = {
      ...this.categories[idx],
      ...patch,
      updatedAt: new Date(),
    };
    this.categories[idx] = updated;
    return { ...updated };
  }

  async findRequestById(id: number): Promise<ServiceRequestRecord | undefined> {
    const found = this.requests.find((r) => r.id === id);
    return found ? { ...found } : undefined;
  }

  async listRequests(): Promise<ServiceRequestRecord[]> {
    return this.requests.map((r) => ({ ...r }));
  }

  async createRequest(
    data: Omit<ServiceRequestRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ServiceRequestRecord> {
    const now = new Date();
    const record: ServiceRequestRecord = {
      id: this.nextRequestId++,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    this.requests.push(record);
    return { ...record };
  }

  async updateRequest(
    id: number,
    patch: Partial<Omit<ServiceRequestRecord, 'id' | 'createdAt'>>,
  ): Promise<ServiceRequestRecord | undefined> {
    const idx = this.requests.findIndex((r) => r.id === id);
    if (idx === -1) return undefined;
    const updated: ServiceRequestRecord = {
      ...this.requests[idx],
      ...patch,
      updatedAt: new Date(),
    };
    this.requests[idx] = updated;
    return { ...updated };
  }

  async appendHistory(
    data: Omit<StatusHistoryRecord, 'id'>,
  ): Promise<StatusHistoryRecord> {
    const record: StatusHistoryRecord = {
      id: this.nextHistoryId++,
      ...data,
    };
    this.history.push(record);
    return { ...record };
  }

  async listHistoryByRequestId(requestId: number): Promise<StatusHistoryRecord[]> {
    return this.history
      .filter((h) => h.requestId === requestId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime() || a.id - b.id)
      .map((h) => ({ ...h }));
  }

  async findFeedbackByRequestId(
    requestId: number,
  ): Promise<FeedbackRecord | undefined> {
    const found = this.feedback.find((f) => f.requestId === requestId);
    return found ? { ...found } : undefined;
  }

  async listFeedback(): Promise<FeedbackRecord[]> {
    return this.feedback.map((f) => ({ ...f }));
  }

  async createFeedback(
    data: Omit<FeedbackRecord, 'id' | 'createdAt'>,
  ): Promise<FeedbackRecord> {
    const record: FeedbackRecord = {
      id: this.nextFeedbackId++,
      ...data,
      createdAt: new Date(),
    };
    this.feedback.push(record);
    return { ...record };
  }
}


--- FILE: assignment 3/src\storage\storage.module.ts ---
import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseFixFlowStore } from './database-fixflow.store';
import { CategoryEntity } from './entities/category.entity';
import { FeedbackEntity } from './entities/feedback.entity';
import { ServiceRequestEntity } from './entities/service-request.entity';
import { StatusHistoryEntity } from './entities/status-history.entity';
import { UserEntity } from './entities/user.entity';
import { FIXFLOW_STORE } from './storage.tokens';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      CategoryEntity,
      ServiceRequestEntity,
      StatusHistoryEntity,
      FeedbackEntity,
    ]),
  ],
  providers: [
    DatabaseFixFlowStore,
    {
      provide: FIXFLOW_STORE,
      useExisting: DatabaseFixFlowStore,
    },
  ],
  exports: [FIXFLOW_STORE, DatabaseFixFlowStore],
})
export class StorageModule {}


--- FILE: assignment 3/src\storage\storage.tokens.ts ---
export const FIXFLOW_STORE = Symbol('FIXFLOW_STORE');


--- FILE: assignment 3/src\storage\storage.types.ts ---
import { Priority } from '../common/enums/priority.enum';
import { RequestStatus } from '../common/enums/request-status.enum';
import { Role } from '../common/enums/role.enum';

export interface UserRecord {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
  supportedCategoryIds: number[];
  createdAt: Date;
}

export interface CategoryRecord {
  id: number;
  name: string;
  description: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceRequestRecord {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  building: string;
  room: string;
  priority: Priority;
  status: RequestStatus;
  requesterId: number;
  assignedTechnicianId: number | null;
  assignedAt: Date | null;
  resolutionNote: string | null;
  resolvedByTechnicianId: number | null;
  resolvedAt: Date | null;
  closedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StatusHistoryRecord {
  id: number;
  requestId: number;
  oldStatus: RequestStatus | null;
  newStatus: RequestStatus;
  actorId: number;
  timestamp: Date;
  note: string | null;
}

export interface FeedbackRecord {
  id: number;
  requestId: number;
  requesterId: number;
  technicianId: number;
  rating: number;
  comment: string | null;
  createdAt: Date;
}

export interface FixFlowStore {
  withLock<T>(key: string, fn: () => Promise<T>): Promise<T>;
  reset(withSeed?: boolean): Promise<void> | void;

  // Users
  findUserByEmail(normalizedEmail: string): Promise<UserRecord | undefined>;
  findUserById(id: number): Promise<UserRecord | undefined>;
  listUsers(): Promise<UserRecord[]>;
  createUser(
    data: Omit<UserRecord, 'id' | 'createdAt'>,
  ): Promise<UserRecord>;

  // Categories
  findCategoryById(id: number): Promise<CategoryRecord | undefined>;
  findCategoryByName(normalizedName: string): Promise<CategoryRecord | undefined>;
  listCategories(activeOnly?: boolean): Promise<CategoryRecord[]>;
  createCategory(
    data: Omit<CategoryRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<CategoryRecord>;
  updateCategory(
    id: number,
    patch: Partial<Pick<CategoryRecord, 'name' | 'description' | 'active'>>,
  ): Promise<CategoryRecord | undefined>;

  // Service Requests
  findRequestById(id: number): Promise<ServiceRequestRecord | undefined>;
  listRequests(): Promise<ServiceRequestRecord[]>;
  createRequest(
    data: Omit<ServiceRequestRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ServiceRequestRecord>;
  updateRequest(
    id: number,
    patch: Partial<Omit<ServiceRequestRecord, 'id' | 'createdAt'>>,
  ): Promise<ServiceRequestRecord | undefined>;

  // Status History
  appendHistory(
    data: Omit<StatusHistoryRecord, 'id'>,
  ): Promise<StatusHistoryRecord>;
  listHistoryByRequestId(requestId: number): Promise<StatusHistoryRecord[]>;

  // Feedback
  findFeedbackByRequestId(requestId: number): Promise<FeedbackRecord | undefined>;
  listFeedback(): Promise<FeedbackRecord[]>;
  createFeedback(
    data: Omit<FeedbackRecord, 'id' | 'createdAt'>,
  ): Promise<FeedbackRecord>;
}


--- FILE: assignment 3/src\storage-replacement.spec.ts ---
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { CategoriesModule } from './categories/categories.module';
import { CategoriesService } from './categories/categories.service';
import { InMemoryFixFlowStore } from './storage/in-memory-fixflow.store';
import { FIXFLOW_STORE } from './storage/storage.tokens';
import { CategoryRecord, FixFlowStore } from './storage/storage.types';

/**
 * Demonstrates replacing the FIXFLOW_STORE token binding with a second small
 * fake implementation without editing any business-service code.
 */
describe('FIXFLOW_STORE Token Replacement', () => {
  it('replaces DatabaseFixFlowStore with a minimal fake FixFlowStore via DI token', async () => {
    const fakeCategories: CategoryRecord[] = [
      {
        id: 99,
        name: 'Fake Lab Category',
        description: 'Provided by an alternate fake storage implementation',
        active: true,
        createdAt: new Date('2026-11-01T00:00:00.000Z'),
        updatedAt: new Date('2026-11-01T00:00:00.000Z'),
      },
    ];

    const fakeStore: Partial<FixFlowStore> = {
      listCategories: async () => fakeCategories,
      findCategoryById: async (id: number) =>
        fakeCategories.find((c) => c.id === id),
      findCategoryByName: async (name: string) =>
        fakeCategories.find((c) => c.name.toLowerCase() === name),
      withLock: async <T>(_key: string, fn: () => Promise<T>) => fn(),
    };

    @Global()
    @Module({
      providers: [{ provide: FIXFLOW_STORE, useValue: fakeStore }],
      exports: [FIXFLOW_STORE],
    })
    class FakeStorageModule {}

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        FakeStorageModule,
        CategoriesModule,
      ],
    }).compile();

    const categoriesService = moduleRef.get(CategoriesService);
    const active = await categoriesService.listActive();

    expect(active).toHaveLength(1);
    expect(active[0].id).toBe(99);
    expect(active[0].name).toBe('Fake Lab Category');

    await moduleRef.close();
  });

  it('also works with InMemoryFixFlowStore as a drop-in replacement', async () => {
    @Global()
    @Module({
      providers: [{ provide: FIXFLOW_STORE, useClass: InMemoryFixFlowStore }],
      exports: [FIXFLOW_STORE],
    })
    class InMemoryStorageModule {}

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        InMemoryStorageModule,
        CategoriesModule,
      ],
    }).compile();

    const categoriesService = moduleRef.get(CategoriesService);
    const active = await categoriesService.listActive();
    expect(active.length).toBeGreaterThanOrEqual(4);

    await moduleRef.close();
  });
});


--- FILE: assignment 3/src\users\users.module.ts ---
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';

@Module({
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}


--- FILE: assignment 3/src\users\users.service.ts ---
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


======================================================================
ASSIGNMENT 4 (React Frontend - FixFlow)
======================================================================

--- FILE: Assignment 4/fixflow_frontend/.env ---
VITE_API_URL=http://localhost:3000/api


--- FILE: Assignment 4/fixflow_frontend/index.html ---
<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>FixFlow</title></head>
  <body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body>
</html>


--- FILE: Assignment 4/fixflow_frontend/package.json ---
{
  "name": "fixflow-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {"dev": "vite", "build": "vite build", "preview": "vite preview"},
  "dependencies": {"@vitejs/plugin-react": "latest", "vite": "latest", "react": "latest", "react-dom": "latest", "react-router-dom": "latest"},
  "devDependencies": {}
}


--- FILE: Assignment 4/fixflow_frontend/src/App.jsx ---
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Requests from './pages/Requests';
import CreateRequest from './pages/CreateRequest';

function PrivateLayout({ children }) {
  return <ProtectedRoute><Navbar />{children}</ProtectedRoute>;
}

export default function App() {
  const { user } = useAuth();
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/"/> : <Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/" element={<PrivateLayout><Dashboard/></PrivateLayout>}/>
    <Route path="/requests" element={<PrivateLayout><Requests/></PrivateLayout>}/>
    <Route path="/new-request" element={<PrivateLayout><CreateRequest/></PrivateLayout>}/>
    <Route path="*" element={<Navigate to="/"/>}/>
  </Routes>;
}


--- FILE: Assignment 4/fixflow_frontend/src/components/Navbar.jsx ---
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return <header className="navbar">
    <Link className="brand" to="/">FixFlow</Link>
    <nav><Link to="/">Dashboard</Link><Link to="/requests">Requests</Link></nav>
    <div className="nav-user">
      <span>{user?.fullName} ({user?.role})</span>
      <button className="secondary" onClick={handleLogout}>Logout</button>
    </div>
  </header>;
}


--- FILE: Assignment 4/fixflow_frontend/src/components/ProtectedRoute.jsx ---
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}


--- FILE: Assignment 4/fixflow_frontend/src/context/AuthContext.jsx ---
import { createContext, useContext, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fixflow_user')); }
    catch { return null; }
  });

  async function login(email, password) {
    const result = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('fixflow_token', result.accessToken);
    localStorage.setItem('fixflow_user', JSON.stringify(result.user));
    setUser(result.user);
  }

  function logout() {
    localStorage.removeItem('fixflow_token');
    localStorage.removeItem('fixflow_user');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}


--- FILE: Assignment 4/fixflow_frontend/src/index.css ---
*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#f4f6fa;color:#182230}a{color:#2563eb;text-decoration:none}button,.button-link{border:0;border-radius:8px;background:#2563eb;color:#fff;padding:10px 15px;font-weight:600;cursor:pointer;font-size:14px}button:disabled{opacity:.6;cursor:not-allowed}.secondary{background:#e8edf5;color:#263449}.danger{background:#dc2626}.navbar{height:auto;min-height:68px;background:#fff;border-bottom:1px solid #e5eaf1;display:flex;align-items:center;justify-content:space-between;padding:12px 5%;gap:20px}.brand{font-size:23px;font-weight:800;color:#172554}.navbar nav{display:flex;gap:22px}.navbar nav a{color:#334155;font-weight:600}.nav-user{display:flex;align-items:center;gap:14px;font-size:13px}.container{max-width:1200px;margin:35px auto;padding:0 22px}.narrow{max-width:760px}.page-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:24px}.page-heading h1{margin:0 0 7px;font-size:28px}.page-heading p,.auth-card>p{color:#64748b;margin:0}.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:14px;margin-bottom:25px}.stat,.panel{background:#fff;border:1px solid #e5eaf1;border-radius:12px;padding:20px}.stat span{display:block;color:#64748b;font-size:13px;margin-bottom:12px}.stat strong{font-size:28px}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;min-width:760px}th,td{text-align:left;padding:13px 12px;border-bottom:1px solid #edf0f4;font-size:13px;vertical-align:top}th{color:#64748b;font-weight:700;background:#fafbfc}.muted,.small{color:#64748b;font-size:12px}.status{display:inline-block;padding:5px 8px;border-radius:20px;background:#eef2ff;color:#3730a3;font-size:11px;font-weight:700}.actions{min-width:145px}.actions button{margin:3px;padding:7px 9px;font-size:12px}.tiny-input{width:55px;padding:7px;border:1px solid #cbd5e1;border-radius:6px}.note-input{width:130px}.auth-page{min-height:100vh;display:grid;place-items:center;padding:20px}.auth-card{width:min(420px,100%);display:flex;flex-direction:column;gap:16px}.auth-card h1{margin:0}.auth-card label,.form-grid label{display:flex;flex-direction:column;gap:7px;font-size:13px;font-weight:700}input,textarea,select{font:inherit;border:1px solid #cbd5e1;border-radius:8px;padding:11px;background:#fff;width:100%;color:#182230}input:focus,textarea:focus,select:focus{outline:2px solid #bfdbfe;border-color:#2563eb}.error{color:#b91c1c;background:#fef2f2;padding:10px;border-radius:7px;font-size:13px}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:17px}.full{grid-column:1/-1}.form-actions{display:flex;gap:10px}.text-link{display:inline-block;margin-top:20px}.small{margin:0}@media(max-width:700px){.navbar{flex-wrap:wrap}.navbar nav{order:3;width:100%}.nav-user{margin-left:auto}.page-heading{align-items:flex-start;gap:15px}.form-grid{grid-template-columns:1fr}.full{grid-column:auto}}


--- FILE: Assignment 4/fixflow_frontend/src/main.jsx ---
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider><App /></AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);


--- FILE: Assignment 4/fixflow_frontend/src/pages/CreateRequest.jsx ---
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function CreateRequest() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title:'', description:'', categoryId:'', building:'', room:'', priority:'MEDIUM' });
  useEffect(() => { api('/categories').then(setCategories).catch(e=>setError(e.message)); }, []);
  async function submit(e) {
    e.preventDefault(); setError('');
    try {
      await api('/requests', { method:'POST', body:JSON.stringify({...form, categoryId:Number(form.categoryId)}) });
      navigate('/requests');
    } catch (e) { setError(e.message); }
  }
  return <main className="container narrow"><div className="page-heading"><div><h1>Create Request</h1><p>Submit a new campus maintenance issue.</p></div></div>
    <form className="panel form-grid" onSubmit={submit}>
      {error && <p className="error full">{error}</p>}
      <label className="full">Title<input required minLength="5" maxLength="100" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
      <label className="full">Description<textarea required minLength="20" maxLength="1000" rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label>Category<select required value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})}><option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>LOW</option><option>MEDIUM</option><option>HIGH</option></select></label>
      <label>Building<input required value={form.building} onChange={e=>setForm({...form,building:e.target.value})}/></label>
      <label>Room<input required value={form.room} onChange={e=>setForm({...form,room:e.target.value})}/></label>
      <div className="full form-actions"><button type="submit">Submit Request</button><button type="button" className="secondary" onClick={()=>navigate('/requests')}>Cancel</button></div>
    </form>
  </main>;
}


--- FILE: Assignment 4/fixflow_frontend/src/pages/Dashboard.jsx ---
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/dashboard').then(setStats).catch(e => setError(e.message)); }, []);
  const counts = stats?.countsByStatus || {};
  return <main className="container">
    <div className="page-heading"><div><h1>Dashboard</h1><p>Hello, {user?.fullName}. Your role is {user?.role}.</p></div>
      {user?.role === 'REQUESTER' && <Link className="button-link" to="/new-request">+ New Request</Link>}</div>
    {error && <p className="error">{error}</p>}
    {!stats ? <p>Loading dashboard...</p> : <>
      <section className="stats-grid">
        <article className="stat"><span>Total requests</span><strong>{stats.totalRequests ?? stats.totalAssignedRequests ?? 0}</strong></article>
        {['OPEN','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED','CANCELLED'].map(s => <article className="stat" key={s}><span>{s.replace('_',' ')}</span><strong>{counts[s] || 0}</strong></article>)}
      </section>
      {user?.role === 'DISPATCHER' && stats.technicians && <section className="panel"><h2>Technician workload</h2><div className="table-wrap"><table><thead><tr><th>Technician</th><th>Assigned</th><th>In progress</th><th>Workload</th><th>Rating</th></tr></thead><tbody>
        {stats.technicians.map(t => <tr key={t.technicianId}><td>{t.fullName}</td><td>{t.assignedCount}</td><td>{t.inProgressCount}</td><td>{t.currentWorkload}</td><td>{t.averageRating ?? 'No ratings'}</td></tr>)}
      </tbody></table></div></section>}
      <Link to="/requests" className="text-link">View all requests →</Link>
    </>}
  </main>;
}


--- FILE: Assignment 4/fixflow_frontend/src/pages/Login.jsx ---
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('requester1@fixflow.edu');
  const [password, setPassword] = useState('FixFlow123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(email, password); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return <main className="auth-page"><form className="panel auth-card" onSubmit={handleSubmit}>
    <h1>Welcome to FixFlow</h1><p>Sign in to manage campus maintenance requests.</p>
    {error && <p className="error">{error}</p>}
    <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
    <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
    <button disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button>
    <p className="small">New requester? <Link to="/register">Create an account</Link></p>
    <p className="small">Demo password: FixFlow123</p>
  </form></main>;
}


--- FILE: Assignment 4/fixflow_frontend/src/pages/Register.jsx ---
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setError('');
    try {
      await api('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      alert('Account created. Please login.'); navigate('/login');
    } catch (err) { setError(err.message); }
  }
  return <main className="auth-page"><form className="panel auth-card" onSubmit={submit}>
    <h1>Create requester account</h1>{error && <p className="error">{error}</p>}
    <label>Full name<input required minLength="2" value={form.fullName} onChange={e => setForm({...form, fullName:e.target.value})}/></label>
    <label>Email<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/></label>
    <label>Password<input required type="password" minLength="8" value={form.password} onChange={e => setForm({...form, password:e.target.value})}/></label>
    <button>Create account</button><p className="small"><Link to="/login">Back to login</Link></p>
  </form></main>;
}


--- FILE: Assignment 4/fixflow_frontend/src/pages/Requests.jsx ---
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Requests() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [techId, setTechId] = useState('3');
  const [notes, setNotes] = useState({});
  async function load() {
    try {
      const [r, c] = await Promise.all([api('/requests?limit=50'), api('/categories')]);
      setItems(r.items || []); setCategories(c || []); setError('');
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);
  async function action(id, endpoint, body) {
    try { await api(`/requests/${id}/${endpoint}`, { method:'POST', body: body ? JSON.stringify(body) : undefined }); await load(); }
    catch (e) { setError(e.message); }
  }
  const categoryName = id => categories.find(c => c.id === id)?.name || `Category ${id}`;
  return <main className="container">
    <div className="page-heading"><div><h1>Service Requests</h1><p>Track and manage maintenance requests.</p></div>
      {user?.role === 'REQUESTER' && <Link className="button-link" to="/new-request">+ New Request</Link>}</div>
    {error && <p className="error">{error}</p>}
    <section className="panel table-wrap"><table><thead><tr><th>ID</th><th>Title</th><th>Category</th><th>Location</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {items.map(r => <tr key={r.id}><td>#{r.id}</td><td><strong>{r.title}</strong><div className="muted">{r.description}</div></td><td>{categoryName(r.categoryId)}</td><td>{r.building}, {r.room}</td><td>{r.priority}</td><td><span className="status">{r.status}</span></td><td className="actions">
        {user?.role === 'DISPATCHER' && r.status === 'OPEN' && <><input aria-label="Technician ID" className="tiny-input" type="number" min="1" value={techId} onChange={e=>setTechId(e.target.value)}/><button onClick={()=>action(r.id,'assign',{technicianId:Number(techId)})}>Assign</button></>}
        {user?.role === 'TECHNICIAN' && r.status === 'ASSIGNED' && <button onClick={()=>action(r.id,'start')}>Start</button>}
        {user?.role === 'TECHNICIAN' && r.status === 'IN_PROGRESS' && <><input className="tiny-input note-input" placeholder="Resolution note (20+ chars)" value={notes[r.id] || ''} onChange={e=>setNotes({...notes,[r.id]:e.target.value})}/><button onClick={()=>action(r.id,'resolve',{resolutionNote:notes[r.id] || ''})}>Resolve</button></>}
        {user?.role === 'REQUESTER' && r.status === 'RESOLVED' && <button onClick={()=>action(r.id,'close')}>Close</button>}
        {user?.role === 'REQUESTER' && r.status === 'OPEN' && <button className="danger" onClick={()=>action(r.id,'cancel')}>Cancel</button>}
        {!((user?.role==='DISPATCHER'&&r.status==='OPEN')||(user?.role==='TECHNICIAN'&&['ASSIGNED','IN_PROGRESS'].includes(r.status))||(user?.role==='REQUESTER'&&['RESOLVED','OPEN'].includes(r.status))) && <span className="muted">—</span>}
      </td></tr>)}
      {items.length===0 && <tr><td colSpan="7">No requests found.</td></tr>}
    </tbody></table></section>
  </main>;
}


--- FILE: Assignment 4/fixflow_frontend/src/services/api.js ---
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function api(path, options = {}) {
  const token = localStorage.getItem('fixflow_token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Array.isArray(result.message)
      ? result.message.join(', ')
      : result.message || 'Something went wrong';
    throw new Error(message);
  }
  // NestJS wraps successful responses as { success, data, requestId }.
  return result.data !== undefined ? result.data : result;
}

