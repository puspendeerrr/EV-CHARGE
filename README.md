# VoltShare India — EV Charging Sharing Marketplace

A web-based peer-to-peer EV charging sharing marketplace connecting EV drivers with private charger hosts across India (Phases 00–10).

## Tech Stack
- **Frontend**: React, Vite, TypeScript, Tailwind CSS (`client/`)
- **Backend**: Node.js, Express, TypeScript, Prisma ORM (`server/`)
- **Database**: PostgreSQL (Neon hosted)
- **Auth**: Short-lived JWT access tokens + HTTP-only rotating refresh cookies + bcrypt
- **Maps**: Google Maps JavaScript API (`@vis.gl/react-google-maps`)

## Core Platform Decisions
- Unified `USER` account supporting both customer bookings and optional host onboarding.
- INR (`₹`) currency, Indian connectors (`15A Socket`, `Type 2 AC`, `CCS2 DC`, `CHAdeMO`), per-hour or per-kWh pricing.
- Direct customer-host payment settlement only (`Payment is handled directly between the customer and charger host. VoltShare India does not collect or process payments.`).

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
# Fill in Neon DATABASE_URL and strong 32+ char JWT secrets in server/.env
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

### 2. One-Time Admin Setup (`server/`)
```powershell
$env:ADMIN_EMAIL="admin@yourdomain.in"
$env:ADMIN_PASSWORD="<strong-password>"
$env:ADMIN_NAME="VoltShare Admin"
npm.cmd run admin:setup
```

### 3. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

## Production Checklist
1. Set `NODE_ENV=production` and strong 32+ char `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` in server environment.
2. Configure `CLIENT_URL` (and optional comma-separated `CORS_ORIGIN`) to exact HTTPS frontend origins.
3. Set `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true` if frontend and backend are hosted on separate domains over HTTPS (`lax` when reverse-proxied on the same origin).
4. Set `VITE_API_BASE_URL` in client build environment.
5. Restrict `VITE_GOOGLE_MAPS_API_KEY` in Google Cloud Console by **HTTP referrer** (`https://yourdomain.in/*`) and **Maps JavaScript API** only.
6. Run `npx prisma migrate deploy` (with `PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK=1` on Neon pooler if needed).

## Health Check
- `GET /api/health` — verifies API server and PostgreSQL connectivity.
