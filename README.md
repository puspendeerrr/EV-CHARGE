# VoltShare India — EV Charging Sharing Marketplace

A web-based peer-to-peer EV charging sharing marketplace connecting EV drivers with private charger hosts across India (Phases 00–10).

## Tech Stack
- **Frontend**: React, Vite, TypeScript, Tailwind CSS (`client/` → Vercel)
- **Backend**: Node.js, Express, TypeScript, Prisma ORM (`server/` → Render)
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

---

## Deployment Configuration (Render + Vercel + Neon)

### Backend on Render (`server/`)
- **Root Directory**: `server`
- **Runtime**: Node.js
- **Build Command**: `npm install && npm run build` (runs `prisma generate && tsc`)
- **Start Command**: `npm run start` (runs `node dist/server.js`)
- **Pre-Deploy / Safe Migrations**: `npx prisma migrate deploy` (never `migrate reset`)
- **Required Render Environment Variables**:
  - `NODE_ENV=production`
  - `PORT` (auto-injected by Render; optionally set if needed)
  - `DATABASE_URL` (Neon connection string with `?sslmode=require`)
  - `JWT_ACCESS_SECRET` (32+ random characters)
  - `JWT_REFRESH_SECRET` (32+ random characters)
  - `CLIENT_URL` (exact Vercel origin, e.g. `https://your-app.vercel.app`)
  - `CORS_ORIGIN` (comma-separated allowed Vercel/custom origins, e.g. `https://your-app.vercel.app`)
  - `COOKIE_SAME_SITE=none`
  - `COOKIE_SECURE=true`

### Frontend on Vercel (`client/`)
- **Root Directory**: `client`
- **Framework Preset**: Vite
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **SPA Routing**: Configured via [client/vercel.json](client/vercel.json) rewrites (`/(.*) -> /index.html`).
- **Required Vercel Environment Variables**:
  - `VITE_API_BASE_URL` (e.g. `https://your-render-service.onrender.com/api`)
  - `VITE_GOOGLE_MAPS_API_KEY` (Google Cloud key restricted by HTTP referrer `https://your-app.vercel.app/*` and **Maps JavaScript API** only)

### Health Check
- `GET /api/health` — verifies API server and Neon PostgreSQL connectivity.
