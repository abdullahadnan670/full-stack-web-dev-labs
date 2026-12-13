# FixFlow - Campus Maintenance and Service Dispatch System

- **Student Name:** `Abdullah`
- **Roll Number:** `241861`
- **Course:** Full Stack Web Development (CS-301), Fall 2026 — Assignment 2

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
- `POST /api/auth/register` — Public requester registration (`201`)
- `POST /api/auth/login` — Credential login returning JWT (`200`)
- `GET /api/categories` — List active categories (authenticated, `200`)
- `POST /api/categories` — Create category (`DISPATCHER`, `201`)
- `PATCH /api/categories/:id` — Update/deactivate category (`DISPATCHER`, `200`)
- `POST /api/requests` — Create service request (`REQUESTER`, `201`)
- `GET /api/requests` — Scoped list with `search`, `categoryId`, `status`, `priority`, `page`, `limit` (`200`)
- `GET /api/requests/:id` — Scoped request details, assignment, history, feedback (`200`)
- `PATCH /api/requests/:id` — Edit own `OPEN` request (`REQUESTER`, `200`)
- `POST /api/requests/:id/cancel` — Cancel own `OPEN` request (`REQUESTER`, `200`)
- `POST /api/requests/:id/assign` — Assign technician (`DISPATCHER`, `200`)
- `POST /api/requests/:id/start` — Start assigned job (`TECHNICIAN`, `200`)
- `POST /api/requests/:id/resolve` — Resolve job with `resolutionNote` (`TECHNICIAN`, `200`)
- `POST /api/requests/:id/close` — Confirm & close `RESOLVED` request (`REQUESTER`, `200`)
- `POST /api/requests/:id/reopen` — Reopen `RESOLVED` request with `reason` (`REQUESTER`, `200`)
- `POST /api/requests/:id/feedback` — Submit rating (1–5) & optional comment for `CLOSED` request (`REQUESTER`, `201`)
- `GET /api/dashboard` — Role-specific summary & technician ratings (`200`)

## Known Limitations
- Uses TypeORM `synchronize: true` for simplicity in development/viva; production deployments should use formal TypeORM migrations instead.
- Refresh tokens and token revocation/logout are omitted as optional extensions.
