# FixFlow Architecture, Request Lifecycle, and Evidence

## 1. Modular Architecture & Custom Injection Token
FixFlow is organized into focused NestJS feature modules:
- `StorageModule` (`@Global()`): Defines the `FIXFLOW_STORE` symbol token and `FixFlowStore` interface, and binds `InMemoryFixFlowStore` via `{ provide: FIXFLOW_STORE, useExisting: InMemoryFixFlowStore }`.
- `UsersModule`: Wraps user lookup and requester creation against `FIXFLOW_STORE`, normalizing emails and stripping `passwordHash`.
- `AuthModule`: Handles public requester registration (`POST /api/auth/register`), credential login (`POST /api/auth/login`), password hashing (`bcryptjs`), and JWT signing (`@nestjs/jwt` + `ConfigService`).
- `CategoriesModule`: Manages service categories (`GET /api/categories`, `POST /api/categories`, `PATCH /api/categories/:id`).
- `RequestsModule`: Implements request creation, scoped discovery/filtering/pagination, status transitions (`OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED / CANCELLED`, `RESOLVED -> OPEN`), audit history, and feedback.
- `ReportsModule`: Computes role-specific dashboard summaries and technician ratings (`GET /api/dashboard`).

### Storage Provider Replacement
All business services inject `@Inject(FIXFLOW_STORE) private readonly store: FixFlowStore` via constructor injection and never instantiate `InMemoryFixFlowStore` directly. In `src/storage-replacement.spec.ts`, `CategoriesModule` is compiled with `.overrideProvider(FIXFLOW_STORE).useValue(fakeStore)`, proving the storage backend can be swapped without modifying any service code.

## 2. Concurrency Strategy (Indivisible Check-and-Update)
`InMemoryFixFlowStore` provides `withLock<T>(key: string, fn: () => Promise<T>): Promise<T>`, an in-process promise-queue mutex. All state-mutating request operations (`create`, `update`, `cancel`, `assign`, `start`, `resolve`, `close`, `reopen`, `submitFeedback`) execute inside `store.withLock('requests-mutation', ...)`. Even when competing parallel requests arrive concurrently (`Promise.all`), each check-and-update sequence runs indivisibly in FIFO order, ensuring requester active-request limits (max 5) and technician capacity limits (max 3) cannot be bypassed and failed operations never write partial state or audit history.

## 3. Request Lifecycle & Observed Execution (`POST /api/requests`)
For the protected route `POST /api/requests` (`@UseGuards(JwtAuthGuard, RolesGuard)` + global `ResponseWrapperInterceptor` + global `ValidationPipe`):

1. **Successful Request (`201 Created`):**
   - `RequestIdMiddleware` generates a UUID `requestId`, attaches `req.requestId`, sets `X-Request-Id` header, and registers the `res.on('finish')` logger.
   - `JwtAuthGuard` verifies the Bearer JWT and attaches `req.user`.
   - `RolesGuard` verifies `req.user.role === Role.REQUESTER`.
   - `ResponseWrapperInterceptor` enters (`before handler`).
   - `ValidationPipe` trims and validates `CreateRequestDto`.
   - `RequestsController.create` -> `RequestsService.create` executes and returns the created request.
   - `ResponseWrapperInterceptor` wraps the response as `{ success: true, data, requestId }` while preserving HTTP `201`.
   - `res.on('finish')` logs method, path, status `201`, and duration.

2. **Authentication Failure (`401 Unauthorized`):**
   - `RequestIdMiddleware` runs and sets `X-Request-Id`.
   - `JwtAuthGuard` rejects the missing/invalid/expired token with `UnauthorizedException` (`401`).
   - **Skipped stages:** `RolesGuard`, `ResponseWrapperInterceptor`, `ValidationPipe`, `RequestsController`, and `RequestsService` are all skipped.
   - `res.on('finish')` still executes and logs `401` with `requestId` and duration.

3. **Validation Failure (`400 Bad Request`):**
   - `RequestIdMiddleware`, `JwtAuthGuard`, `RolesGuard`, and `ResponseWrapperInterceptor` entry all execute (guards run *before* pipes in NestJS).
   - `ValidationPipe` rejects invalid DTO fields (e.g., short description or unknown field) with `BadRequestException` (`400`).
   - **Skipped stages:** `RequestsController.create` and `RequestsService.create` are skipped. `ResponseWrapperInterceptor` catches the error stream without wrapping it into `{ success: true }`, letting NestJS return the standard `400` error payload.
   - `res.on('finish')` logs `400` with `requestId` and duration.
