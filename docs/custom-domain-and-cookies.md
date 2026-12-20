# VoltShare India — Same-Site API Custom Domain & Cookie Migration Guide (VS-H02)

> **Status:** Prepared in configuration and documentation only. `https://api.voltshare.algorithyum.in` has **not** yet been verified via live DNS lookup or HTTPS TLS issuance — complete the manual Render, DNS, and Vercel steps below before switching `COOKIE_SAME_SITE` to `lax`.

## Why Migrate to `https://api.voltshare.algorithyum.in`?

- **Frontend Domain:** `https://voltshare.algorithyum.in` (Vercel)
- **Target API Domain:** `https://api.voltshare.algorithyum.in` (Render Custom Domain)

When the frontend is hosted on `voltshare.algorithyum.in` and the backend on `*.onrender.com`, browsers (especially **iPhone Safari ITP** and **installed iOS Standalone PWAs**) classify `ev_refresh_token` as a **third-party / cross-site cookie** requiring `SameSite=None; Secure`, which Safari frequently restricts or evicts.

Because `voltshare.algorithyum.in` and `api.voltshare.algorithyum.in` share the same registrable site (`algorithyum.in`), moving the API to `https://api.voltshare.algorithyum.in` makes `ev_refresh_token` a **first-party same-site cookie** (`SameSite=Lax; Secure; HttpOnly`), dramatically improving iOS Safari and standalone PWA login persistence without changing token storage rules.

---

## 1. Required Render Custom Domain Configuration

1. Open your **Render Dashboard → Web Service (`server`) → Settings → Custom Domains**.
2. Click **Add Custom Domain** and enter:
   - `api.voltshare.algorithyum.in`
3. Note the exact CNAME target shown by Render (typically `<your-service>.onrender.com`).
4. Wait until DNS propagates and Render shows **Verified** with an active TLS/SSL certificate before updating `COOKIE_SAME_SITE` or `VITE_API_BASE_URL`.

> **Render Proxy Setting:** Render routes traffic through 1 reverse-proxy hop (`app.set('trust proxy', env.TRUST_PROXY_HOPS)` defaults to `1`). Leave `TRUST_PROXY_HOPS=1` unless you add Cloudflare proxy (orange cloud) in front of Render, in which case set `TRUST_PROXY_HOPS=2`.

---

## 2. Required DNS Records (`algorithyum.in`)

In your DNS provider for `algorithyum.in`:

| Type | Host / Name | Target / Value | Proxy / TTL | Notes |
| --- | --- | --- | --- | --- |
| `CNAME` | `api.voltshare` (or `api.voltshare.algorithyum.in`) | `<your-render-service>.onrender.com` | **DNS Only** (recommended until TLS issued), Auto/300s | Exact hostname shown in Render Custom Domains |

Verify propagation before cutting over traffic:
```powershell
nslookup api.voltshare.algorithyum.in
curl.exe -i https://api.voltshare.algorithyum.in/api/health
```
Confirm HTTP `200 OK`, valid TLS certificate for `api.voltshare.algorithyum.in`, and `"database": "connected"`.

---

## 3. Environment Variable Cutover (Zero-Downtime Order)

### Step A — Update Render Backend Environment Variables
Do **not** switch `COOKIE_SAME_SITE` away from `none` until `https://api.voltshare.algorithyum.in` has valid HTTPS!

1. **Before frontend cutover (keep current production working):**
   - `CLIENT_URL=https://voltshare.algorithyum.in`
   - `CORS_ORIGIN=https://voltshare.algorithyum.in` *(add any active `.vercel.app` preview origin comma-separated only if still needed during cutover)*
   - `COOKIE_SAME_SITE=none` *(temporary while any client still calls `*.onrender.com`)*
   - `COOKIE_SECURE=true`
   - `TRUST_PROXY_HOPS=1`

2. **Once `https://api.voltshare.algorithyum.in/api/health` is verified AND Vercel points to it:**
   - `NODE_ENV=production`
   - `CLIENT_URL=https://voltshare.algorithyum.in`
   - `CORS_ORIGIN=https://voltshare.algorithyum.in`
   - `COOKIE_SAME_SITE=lax`
   - `COOKIE_SECURE=true`
   - Leave `COOKIE_DOMAIN` **unset** (recommended: keeps `ev_refresh_token` host-only to `api.voltshare.algorithyum.in` while still working as same-site for `https://voltshare.algorithyum.in` fetch requests with `credentials: 'include'`).

### Step B — Update Vercel Frontend Environment Variable
1. Open **Vercel Project (`client`) → Settings → Environment Variables**.
2. Set **`VITE_API_BASE_URL`** for Production to:
   ```text
   https://api.voltshare.algorithyum.in/api
   ```
   *(No trailing slash.)*
3. Trigger a **Redeploy** in Vercel so Vite bakes the updated `VITE_API_BASE_URL` into the bundle and service worker config.

---

## 4. Secure Cookie Attributes Checklist

When inspected via browser DevTools after login (`POST /api/auth/login`) on `https://voltshare.algorithyum.in`:
- Cookie name: `ev_refresh_token`
- `HttpOnly`: `true`
- `Secure`: `true`
- `SameSite`: `Lax` (after same-site domain migration) or `None` (during cross-site `onrender.com` period)
- `Path`: `/api/auth`
- `Domain`: host-only (`api.voltshare.algorithyum.in`)
- **CORS response headers** on `https://api.voltshare.algorithyum.in`:
  - `Access-Control-Allow-Origin: https://voltshare.algorithyum.in` (never `*`)
  - `Access-Control-Allow-Credentials: true`

---

## 5. Verification Steps for iPhone Safari & Installed iOS PWA

1. **iPhone Safari Login & Refresh Persistence:**
   1. Open `https://voltshare.algorithyum.in` in **iPhone Safari** (ensure Settings → Safari → *Prevent Cross-Site Tracking* remains enabled at default Apple settings).
   2. Sign in with a test account and confirm `/dashboard` loads.
   3. Force-close Safari completely from the iOS App Switcher, wait ~10 seconds (or wait past the 15-minute `JWT_ACCESS_EXPIRES_IN` window), then reopen Safari to `https://voltshare.algorithyum.in/dashboard`.
   4. Confirm the user remains signed in (`POST /api/auth/refresh` returns `200` with rotated `ev_refresh_token`).

2. **Installed iOS Standalone PWA Persistence:**
   1. In iPhone Safari on `https://voltshare.algorithyum.in`, tap **Install App** (or **Share → Add to Home Screen → Add**).
   2. Launch **VoltShare** from the iOS Home Screen (standalone display mode — Safari WebKit uses an isolated PWA cookie jar).
   3. Sign in inside the standalone PWA, force-close the standalone app from the App Switcher, reopen it from the Home Screen, and navigate across `/dashboard`, `/bookings`, and `/notifications`.
   4. Confirm login persists seamlessly, no `401` loop occurs, and **Install App** stays hidden inside standalone mode.
