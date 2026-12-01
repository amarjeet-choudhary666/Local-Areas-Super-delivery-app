# Super Delivery App

## Setup

1. Change to the frontend directory:
   ```powershell
   cd frontend
   ```
2. If `.env` does not already exist, copy `.env.example` to `.env`. The example points to the local backend on port `3000`; update the host and port for your device. Then install dependencies:
   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   npm install
   ```
3. Start the backend and apply/seed Prisma data.
4. Start Expo:
   ```powershell
   npm start
   ```
   The start scripts use Expo LAN mode so Android devices receive the computer's LAN address instead of `127.0.0.1`. Connect the device and computer to the same Wi-Fi.

## API URL

- In Expo development, a `localhost` API URL is automatically changed to the Expo LAN host on native devices and to the browser host on web. Android falls back to `http://10.0.2.2:3000/api/v1` when Expo host information is unavailable.
- Physical devices must be on the same network as the backend computer, and the backend port must be reachable. If automatic host detection is unavailable, set `EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:3000/api/v1`.
- Production: configure `EXPO_PUBLIC_API_URL=https://your-host/api/v1`

Set `EXPO_PUBLIC_API_URL` in `frontend/.env` to match the backend port and network origin when needed. Restart Expo after changing it. The backend permits loopback and private-LAN browser origins in development; production browser origins must be listed in `CORS_ORIGINS`.

## Authentication

On iOS and Android, access and refresh tokens are stored with Expo SecureStore. On web, they use tab-scoped `sessionStorage` and are cleared when the browser tab closes. The app restores `/auth/me`, refreshes expired sessions, and uses the backend role for route guards. Logout revokes the refresh session and disconnects Socket.IO.

Customers can create an account from the sign-in screen. Rider and admin accounts must be provisioned by an administrator; public registration creates customer accounts only.

## Architecture

HTTP calls are centralized in `src/api`. Zustand stores hold session and cart state; catalog, dashboard, rider, and admin screens fetch server data directly or through stores. Socket.IO is created after authentication for realtime order and rider events.

## Validation

```powershell
npm run build
npm test
npm run lint
```

## Customer workflow

The customer workflow uses live API data from account registration and sign-in through catalog search, cart changes, address selection, server-validated checkout, idempotent order placement, order history, cancellation, reorder, and order notifications. No sample customer, product, or order records are bundled in the frontend.

Rider and admin access is role-guarded. Rider availability, delivery actions, and location updates use the existing rider endpoints. Admin dashboards load live metrics and orders, advance orders through confirmation/preparation/pickup readiness, and assign ready orders to an available rider. Product and inventory management screens are not currently exposed in the mobile client.
