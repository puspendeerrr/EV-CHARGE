import type { Request } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { env } from '../config/env';

function getClientIpKey(req: Request): string {
  return ipKeyGenerator(req.ip || req.socket.remoteAddress || 'unknown');
}

function buildRateLimitMessage(message: string) {
  return {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message,
    },
  };
}

export function createAuthRateLimiter(options?: {
  windowMs?: number;
  limit?: number;
}) {
  return rateLimit({
    windowMs: options?.windowMs ?? 15 * 60 * 1000,
    limit: options?.limit ?? (env.NODE_ENV === 'test' ? 100 : 20),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: buildRateLimitMessage(
      'Too many authentication attempts. Please try again later.'
    ),
  });
}

export function createRegisterRateLimiter(options?: {
  windowMs?: number;
  limit?: number;
}) {
  return rateLimit({
    windowMs: options?.windowMs ?? 15 * 60 * 1000,
    limit: options?.limit ?? (env.NODE_ENV === 'test' ? 200 : 10),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => `register:ip:${getClientIpKey(req)}`,
    message: buildRateLimitMessage(
      'Too many registration attempts. Please try again later.'
    ),
  });
}

export function createLoginIpRateLimiter(options?: {
  windowMs?: number;
  limit?: number;
  skipSuccessfulRequests?: boolean;
}) {
  return rateLimit({
    windowMs: options?.windowMs ?? 15 * 60 * 1000,
    limit: options?.limit ?? (env.NODE_ENV === 'test' ? 200 : 15),
    skipSuccessfulRequests: options?.skipSuccessfulRequests ?? true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => `login:ip:${getClientIpKey(req)}`,
    message: buildRateLimitMessage(
      'Too many failed sign-in attempts from this network. Please try again later.'
    ),
  });
}

export function createLoginEmailRateLimiter(options?: {
  windowMs?: number;
  limit?: number;
  skipSuccessfulRequests?: boolean;
}) {
  return rateLimit({
    windowMs: options?.windowMs ?? 15 * 60 * 1000,
    limit: options?.limit ?? (env.NODE_ENV === 'test' ? 200 : 8),
    skipSuccessfulRequests: options?.skipSuccessfulRequests ?? true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => {
      const rawEmail = (req.body as { email?: unknown } | undefined)?.email;
      const normalizedEmail =
        typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
      if (normalizedEmail) {
        return `login:email:${normalizedEmail}`;
      }
      return `login:email-fallback:${getClientIpKey(req)}`;
    },
    message: buildRateLimitMessage(
      'Too many failed sign-in attempts for this account. Please try again later.'
    ),
  });
}

export function createRefreshRateLimiter(options?: {
  windowMs?: number;
  limit?: number;
}) {
  return rateLimit({
    windowMs: options?.windowMs ?? 15 * 60 * 1000,
    limit: options?.limit ?? (env.NODE_ENV === 'test' ? 1000 : 120),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => `refresh:ip:${getClientIpKey(req)}`,
    message: buildRateLimitMessage(
      'Too many session refresh requests. Please wait a moment and try again.'
    ),
  });
}

export const authRateLimiter = createAuthRateLimiter();
export const registerRateLimiter = createRegisterRateLimiter();
export const loginIpRateLimiter = createLoginIpRateLimiter();
export const loginEmailRateLimiter = createLoginEmailRateLimiter();
export const refreshRateLimiter = createRefreshRateLimiter();

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'test' ? 10000 : 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) => req.path === '/health' || req.originalUrl === '/api/health',
  message: buildRateLimitMessage(
    'Too many requests. Please try again later.'
  ),
});
