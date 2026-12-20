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
  - `CLIENT_URL` (exact frontend origin, e.g. `https://voltshare.algorithyum.in`)
  - `CORS_ORIGIN` (comma-separated allowed origins, e.g. `https://voltshare.algorithyum.in`)
  - `TRUST_PROXY_HOPS=1` (Render reverse proxy hop count)
  - `COOKIE_SAME_SITE=none` while calling `*.onrender.com`, or `COOKIE_SAME_SITE=lax` once same-site `https://api.voltshare.algorithyum.in` DNS/TLS is verified
  - `COOKIE_SECURE=true`

> **Same-Site API Domain Migration (`VS-H02`)**: See [`docs/custom-domain-and-cookies.md`](docs/custom-domain-and-cookies.md) for Render custom domain (`api.voltshare.algorithyum.in`), DNS `CNAME`, Vercel `VITE_API_BASE_URL`, `SameSite=Lax` cookie cutover, and iPhone Safari / iOS PWA testing steps.

> **SEO, AEO, GEO, Local SEO & Analytics (`docs/seo-analytics-distribution.md`)**: See [`docs/seo-analytics-distribution.md`](docs/seo-analytics-distribution.md) for `robots.txt`, `sitemap.xml`, GA4/Search Console setup, keyword mapping, 20-article roadmap, and 30/60/90-day growth plan.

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
- **PWA Headers**: [client/vercel.json](client/vercel.json) sets `Cache-Control: public, max-age=0, must-revalidate` for `/sw.js`, `/workbox-*.js`, and `/manifest.webmanifest` so updates propagate reliably over HTTPS.

### Progressive Web App (PWA) Installation & Caching
- **Manifest & Icons**: Served at `/manifest.webmanifest` (`VoltShare India`, standalone display mode, `#047857` theme color) with PNG icons (`192x192`, `512x512`, `maskable 512x512`, and `apple-touch-icon.png`).
- **Offline & Security Rules**: Only static app shell assets (JS, CSS, HTML, fonts, icons, and `offline.html`) are cached. All `/api/*` requests (authentication, refresh cookies, bookings, charger availability, reviews, notifications, admin) and Google Maps APIs use `NetworkOnly` and are never stored in CacheStorage.
- **How to Install**:
  - **Android (Chrome/Edge)**: Tap **Install App** in the header/mobile menu or use **Add to Home screen / Install app** from the browser menu.
  - **iPhone / iPad (Safari)**: Tap **Install App** for guided steps, or tap **Share → Add to Home Screen → Add**.
  - **Windows / Desktop (Chrome/Edge)**: Click **Install App** in the navbar or the install icon in the browser address bar.

### Health Check
- `GET /api/health` — verifies API server and Neon PostgreSQL connectivity.
