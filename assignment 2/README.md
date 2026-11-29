# FixFlow - Campus Maintenance and Service Dispatch System

- **Student Name:** `[Your Name]`
- **Roll Number:** `[Your Roll Number]`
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

## Storage & Reset Behavior
- The application uses `InMemoryFixFlowStore` bound to the `FIXFLOW_STORE` injection token in `StorageModule`.
- On startup (and when calling `store.reset(true)` or running `npm run seed`), the store initializes 4 categories (`Electrical`, `Plumbing`, `IT Support`, `Furniture`), 6 users, and 3 representative requests.
- Restarting the server resets in-memory state back to the deterministic seed.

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
- Uses in-memory storage for single-process demonstration; data does not persist across process restarts.
- Refresh tokens and token revocation/logout are omitted as optional extensions.
