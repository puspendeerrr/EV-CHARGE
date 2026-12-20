import crypto from 'crypto';
import cookieParser from 'cookie-parser';
import express from 'express';
import request from 'supertest';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { app } from '../app';
import { prisma } from '../config/prisma';
import { requireAuth, requireRole } from '../middleware/auth.middleware';
import { errorHandler } from '../middleware/error.middleware';
import {
  createAuthRateLimiter,
  createLoginEmailRateLimiter,
  createLoginIpRateLimiter,
  createRefreshRateLimiter,
} from '../middleware/rateLimit.middleware';
import * as authService from '../modules/auth/auth.service';

function extractCookieValue(
  setCookieHeaders: string[] | string | undefined,
  name: string
): string | null {
  if (!setCookieHeaders) return null;
  const headers = Array.isArray(setCookieHeaders)
    ? setCookieHeaders
    : [setCookieHeaders];
  for (const header of headers) {
    if (header.startsWith(`${name}=`)) {
      return header.split(';')[0];
    }
  }
  return null;
}

describe('Phase 01 — Authentication API', () => {
  const createdUserIds: string[] = [];
  const uniqueSuffix = crypto.randomUUID().slice(0, 8);
  const testEmail = `ev.driver.${uniqueSuffix}@example.com`;
  const testPhoneInput = `98${Math.floor(10000000 + Math.random() * 89999999)}`;
  const validPassword = 'ChargeUser123';

  let accessToken = '';
  let refreshCookie = '';
  let userId = '';

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await prisma.refreshToken.deleteMany({
        where: { userId: { in: createdUserIds } },
      });
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    await prisma.$disconnect();
  });

  it('rejects weak password and invalid Indian mobile number on register', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      phone: '12345',
      password: 'weak',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('registers a new USER, ignores client role escalation, and sets HTTP-only refresh cookie', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Sharma',
      email: testEmail.toUpperCase(),
      phone: testPhoneInput,
      password: validPassword,
      role: 'ADMIN',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTypeOf('string');
    expect(res.body.data.user).toMatchObject({
      name: 'Aarav Sharma',
      email: testEmail.toLowerCase(),
      phone: `+91${testPhoneInput}`,
      role: 'USER',
      isHostOnboarded: false,
      isEmailVerified: false,
    });
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const setCookies = res.headers['set-cookie'];
    const cookieHeader = Array.isArray(setCookies) ? setCookies[0] : setCookies;
    expect(cookieHeader).toContain('HttpOnly');
    expect(cookieHeader).toContain('Path=/api/auth');

    refreshCookie = extractCookieValue(setCookies, 'ev_refresh_token') ?? '';
    expect(refreshCookie).not.toBe('');

    accessToken = res.body.data.accessToken;
    userId = res.body.data.user.id;
    createdUserIds.push(userId);
  });

  it('rejects duplicate email registration with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Duplicate User',
      email: testEmail,
      password: validPassword,
    });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_ALREADY_EXISTS');
  });

  it('blocks GET /api/auth/me without Bearer token and allows with valid token', async () => {
    const unauthRes = await request(app).get('/api/auth/me');
    expect(unauthRes.status).toBe(401);

    const authRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(authRes.status).toBe(200);
    expect(authRes.body.data.user.id).toBe(userId);
    expect(authRes.body.data.user.role).toBe('USER');
  });

  it('enforces role-based authorization via requireRole middleware', async () => {
    const rbacApp = express();
    rbacApp.use(cookieParser());
    rbacApp.get(
      '/admin-only',
      requireAuth,
      requireRole('ADMIN'),
      (_req, res) => {
        res.status(200).json({ ok: true });
      }
    );
    rbacApp.use(errorHandler);

    const userRes = await request(rbacApp)
      .get('/admin-only')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(userRes.status).toBe(403);
    expect(userRes.body.error.code).toBe('FORBIDDEN');

    const adminEmail = `ev.admin.${uniqueSuffix}@example.com`;
    const regAdmin = await request(app).post('/api/auth/register').send({
      name: 'Platform Admin',
      email: adminEmail,
      password: validPassword,
    });
    const adminId = regAdmin.body.data.user.id as string;
    createdUserIds.push(adminId);

    await prisma.user.update({
      where: { id: adminId },
      data: { role: 'ADMIN' },
    });

    const loginAdmin = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password: validPassword,
    });
    const adminToken = loginAdmin.body.data.accessToken as string;

    const adminRes = await request(rbacApp)
      .get('/admin-only')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body).toEqual({ ok: true });
  });

  it('rejects wrong password and succeeds on valid login', async () => {
    const badRes = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: 'WrongPassword1',
    });
    expect(badRes.status).toBe(401);
    expect(badRes.body.error.code).toBe('INVALID_CREDENTIALS');

    const goodRes = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: validPassword,
    });
    expect(goodRes.status).toBe(200);
    expect(goodRes.body.data.accessToken).toBeTypeOf('string');
    refreshCookie =
      extractCookieValue(goodRes.headers['set-cookie'], 'ev_refresh_token') ??
      '';
    expect(refreshCookie).not.toBe('');
  });

  it('rotates refresh token and revokes token family on reuse', async () => {
    const oldCookie = refreshCookie;
    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [oldCookie]);

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTypeOf('string');
    const rotatedCookie =
      extractCookieValue(
        refreshRes.headers['set-cookie'],
        'ev_refresh_token'
      ) ?? '';
    expect(rotatedCookie).not.toBe('');
    expect(rotatedCookie).not.toBe(oldCookie);

    const reuseRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [oldCookie]);
    expect(reuseRes.status).toBe(401);
    expect(reuseRes.body.error.code).toBe('REFRESH_TOKEN_REUSED');

    const afterReuseRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [rotatedCookie]);
    expect(afterReuseRes.status).toBe(401);
  });

  it('revokes session on logout and rejects subsequent refresh', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: validPassword,
    });
    const sessionCookie =
      extractCookieValue(loginRes.headers['set-cookie'], 'ev_refresh_token') ??
      '';

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', [sessionCookie]);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.success).toBe(true);

    const refreshAfterLogout = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [sessionCookie]);
    expect(refreshAfterLogout.status).toBe(401);
  });

  it('enforces rate limiting on authentication endpoints', async () => {
    const limitedApp = express();
    limitedApp.post(
      '/limited-login',
      createAuthRateLimiter({ windowMs: 60_000, limit: 2 }),
      (_req, res) => {
        res.status(200).json({ ok: true });
      }
    );

    const r1 = await request(limitedApp).post('/limited-login');
    const r2 = await request(limitedApp).post('/limited-login');
    const r3 = await request(limitedApp).post('/limited-login');

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(429);
    expect(r3.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });

  it('VS-H01: atomic refresh rotation rejects concurrent token replay without forking session chains', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: validPassword,
    });
    expect(loginRes.status).toBe(200);
    const cookie =
      extractCookieValue(loginRes.headers['set-cookie'], 'ev_refresh_token') ??
      '';

    const [resA, resB] = await Promise.all([
      request(app).post('/api/auth/refresh').set('Cookie', [cookie]),
      request(app).post('/api/auth/refresh').set('Cookie', [cookie]),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([200, 401]);
    const failedRes = resA.status === 401 ? resA : resB;
    expect(failedRes.body.error.code).toBe('REFRESH_TOKEN_REUSED');
  });

  it('VS-M01: preserves refresh cookie on temporary 500 errors and clears cookie only on terminal auth rejection', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: validPassword,
    });
    const validCookie =
      extractCookieValue(loginRes.headers['set-cookie'], 'ev_refresh_token') ??
      '';

    const spy = vi
      .spyOn(authService, 'refreshUserSession')
      .mockRejectedValueOnce(new Error('Temporary database connection error'));

    const tempFailRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [validCookie]);
    expect(tempFailRes.status).toBe(500);

    // Cookie MUST NOT be cleared when transient 500 occurs
    const setCookiesOn500 = tempFailRes.headers['set-cookie'] ?? [];
    const clearedOn500 = (
      Array.isArray(setCookiesOn500) ? setCookiesOn500 : [setCookiesOn500]
    ).some((header) => String(header).includes('ev_refresh_token=;'));
    expect(clearedOn500).toBe(false);

    spy.mockRestore();

    // Terminal invalid token MUST clear cookie
    const invalidRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', ['ev_refresh_token=not-a-valid-jwt']);
    expect(invalidRes.status).toBe(401);
    const setCookiesOn401 = invalidRes.headers['set-cookie'] ?? [];
    const clearedOn401 = (
      Array.isArray(setCookiesOn401) ? setCookiesOn401 : [setCookiesOn401]
    ).some((header) => String(header).includes('ev_refresh_token=;'));
    expect(clearedOn401).toBe(true);
  });

  it('VS-M02: separates refresh rate limits from login limits and enforces normalized email login throttling', async () => {
    const isolatedApp = express();
    isolatedApp.set('trust proxy', 1);
    isolatedApp.use(express.json());
    const loginIpLimiter = createLoginIpRateLimiter({
      windowMs: 60_000,
      limit: 10,
    });
    const loginEmailLimiter = createLoginEmailRateLimiter({
      windowMs: 60_000,
      limit: 2,
    });
    const refreshLimiter = createRefreshRateLimiter({
      windowMs: 60_000,
      limit: 5,
    });

    isolatedApp.post('/refresh', refreshLimiter, (_req, res) => {
      res.status(200).json({ ok: true });
    });
    isolatedApp.post(
      '/login',
      loginIpLimiter,
      loginEmailLimiter,
      (req, res) => {
        const body = req.body as { password?: string };
        if (body.password !== 'GoodPass123') {
          res.status(401).json({ ok: false });
          return;
        }
        res.status(200).json({ ok: true });
      }
    );

    // 4 refresh calls must not consume the login budget
    for (let i = 0; i < 4; i += 1) {
      const r = await request(isolatedApp).post('/refresh');
      expect(r.status).toBe(200);
    }

    // Normalized email throttling stops brute force across varying casing/IPs without blocking another account
    const fail1 = await request(isolatedApp)
      .post('/login')
      .set('X-Forwarded-For', '10.0.0.1')
      .send({ email: 'Victim@Example.COM', password: 'bad' });
    const fail2 = await request(isolatedApp)
      .post('/login')
      .set('X-Forwarded-For', '10.0.0.2')
      .send({ email: ' victim@example.com ', password: 'bad' });
    const blocked = await request(isolatedApp)
      .post('/login')
      .set('X-Forwarded-For', '10.0.0.3')
      .send({ email: 'victim@example.com', password: 'bad' });

    expect(fail1.status).toBe(401);
    expect(fail2.status).toBe(401);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMIT_EXCEEDED');

    const otherUserLogin = await request(isolatedApp)
      .post('/login')
      .set('X-Forwarded-For', '10.0.0.4')
      .send({ email: 'other@example.com', password: 'GoodPass123' });
    expect(otherUserLogin.status).toBe(200);
  });
});
