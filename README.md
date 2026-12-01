# Local Areas Super Delivery App

Super Delivery is a React Native/Expo client with an Express API backed by PostgreSQL and Prisma. The frontend and backend are separate npm projects in this repository.

## Requirements

- Node.js 22 or newer and npm
- PostgreSQL locally, or a Neon PostgreSQL database
- Docker Compose for the local PostgreSQL and Redis option
- Expo Go or an Android/iOS simulator to run the mobile app

## 1. Configure and start the backend

In PowerShell:

```powershell
Set-Location .\backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `backend\.env` before starting the API:

- Set `DATABASE_URL` to your PostgreSQL URL. For Neon, use the pooled connection URL (the hostname contains `-pooler`).
- Set `PORT=3000` to match the frontend example URL below, or update the frontend URL to use your chosen port.
- For local PostgreSQL and Redis, keep the example URLs and start the services:

  ```powershell
  docker compose up -d
  ```

- When using Neon without Redis, set `REDIS_URL=`. Redis is optional for local API startup.

Install dependencies, apply the checked-in migrations, and seed the demo catalog/accounts:

```powershell
npm install
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

The API base URL is `http://localhost:3000/api/v1` when `PORT=3000`. Check `http://localhost:3000/health/live` for API liveness and `http://localhost:3000/health/ready` for database readiness. In development, API documentation is available at `http://localhost:3000/api/docs`.

## 2. Configure and start the frontend

Open a second PowerShell terminal:

```powershell
Set-Location .\frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm start
```

`npm start` launches Expo in LAN mode. Keep the computer and physical device on the same Wi-Fi network. If the device cannot reach the API, set `EXPO_PUBLIC_API_URL` in `frontend\.env` to the computer's LAN address, for example:

```text
EXPO_PUBLIC_API_URL=http://192.168.1.35:3000/api/v1
```

Use the actual LAN IP of the computer running the backend. For an Android emulator, `http://10.0.2.2:3000/api/v1` can be used; for an iOS simulator, use `http://localhost:3000/api/v1`. Restart Expo after changing the URL. If the backend uses another port, use that port in the URL.

To run the web client instead:

```powershell
npm run web
```

## Demo login credentials

These accounts are created by `npm run db:seed` only when `NODE_ENV` is not `production` and `DEMO_MODE=true`.

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@superdelivery.demo` | `SuperDelivery123!` |
| Rider | `rider@superdelivery.demo` | `SuperDelivery123!` |
| Admin | `admin@superdelivery.demo` | `SuperDelivery123!` |

Use the customer account to browse the catalog, manage a cart and addresses, and place a cash-on-delivery demo order. Rider and admin screens are role-restricted. These are public demo credentials, not private account credentials; never enable demo mode or use these passwords in production.

## Production and secrets

Do not commit `backend\.env` or `frontend\.env`; they contain local configuration and may contain secrets. Use private environment settings for deployments. Production requires `DEMO_MODE=false`, strong separate JWT secrets, and configured `CORS_ORIGINS`. Never put database credentials or JWT secrets in frontend variables.

## Checks

Run backend checks from `backend`:

```powershell
npm run build
npm test
```

Run frontend checks from `frontend`:

```powershell
npm run build
npm test
npm run lint
```
