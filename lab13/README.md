# Lab 12 — Full-Stack TechVault E-Commerce Store (React + NestJS)

Connects the React frontend (`lab11-react`) with the NestJS backend (`lab9`) featuring the complete NestJS request flow (`LoggerMiddleware`, `AuthGuard`, `RolesGuard`, `ResponseTransformInterceptor`, `ValidationPipe`, `HttpExceptionFilter`).

## Structure
- `backend/` — NestJS API (`http://localhost:3000`)
- `frontend/` — React + Vite UI (`http://localhost:5173`)

## How to Run
1. **Start the Backend (Terminal 1):**
   ```powershell
   cd lab12/backend
   npm run start:dev
   ```
2. **Start the Frontend (Terminal 2):**
   ```powershell
   cd lab12/frontend
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.
   - Demo login: `user@example.com` / `password123` (or register via **Sign Up**).
   - Add items to cart, log in, and place an order at **Checkout**.
