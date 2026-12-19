import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env';

export function createAuthRateLimiter(options?: {
  windowMs?: number;
  limit?: number;
}) {
  return rateLimit({
    windowMs: options?.windowMs ?? 15 * 60 * 1000,
    limit: options?.limit ?? (env.NODE_ENV === 'test' ? 100 : 20),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many authentication attempts. Please try again later.',
      },
    },
  });
}

export const authRateLimiter = createAuthRateLimiter();

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'test' ? 10000 : 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) => req.path === '/health' || req.originalUrl === '/api/health',
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please try again later.',
    },
  },
});
