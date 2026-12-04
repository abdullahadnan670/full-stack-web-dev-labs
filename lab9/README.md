# Lab 9 TechVault

The API uses PostgreSQL when `DATABASE_URL` is set. On startup it creates a
`store_data` table and stores products, users, orders, and reviews there. If
`DATABASE_URL` is not set, it keeps using in-memory storage.

1. Create an empty PostgreSQL database named `techvault`.
2. Install the API dependencies from this folder:

   ```powershell
   npm install
   ```

3. Set the connection string in PowerShell:

   ```powershell
   $env:DATABASE_URL = "postgres://postgres:your_password@localhost:5432/techvault"
   ```

4. Start the API:

   ```powershell
   npm run start:dev
   ```

The `pg` Node.js driver is an application dependency; PostgreSQL itself must be
installed or hosted separately.
