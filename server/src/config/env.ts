import path from 'path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
    CLIENT_URL: z.string().url().default('http://localhost:5173'),
    CORS_ORIGIN: z.string().trim().optional(),
    COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
    COOKIE_SECURE: z.enum(['true', 'false']).optional(),
    COOKIE_DOMAIN: z.string().trim().optional(),
    DATABASE_URL: z.string().trim().optional(),
    JWT_ACCESS_SECRET: z.string().trim().optional(),
    JWT_REFRESH_SECRET: z.string().trim().optional(),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (!data.DATABASE_URL) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['DATABASE_URL'],
          message: 'DATABASE_URL is required in production',
        });
      }
      if (!data.JWT_ACCESS_SECRET || data.JWT_ACCESS_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_ACCESS_SECRET'],
          message: 'JWT_ACCESS_SECRET must be at least 32 characters in production',
        });
      }
      if (!data.JWT_REFRESH_SECRET || data.JWT_REFRESH_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_REFRESH_SECRET'],
          message: 'JWT_REFRESH_SECRET must be at least 32 characters in production',
        });
      }
      if (data.COOKIE_SAME_SITE === 'none' && data.COOKIE_SECURE === 'false') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['COOKIE_SECURE'],
          message: 'COOKIE_SECURE cannot be false when COOKIE_SAME_SITE is none',
        });
      }
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    'Invalid environment configuration:',
    parsed.error.flatten().fieldErrors
  );
  process.exit(1);
}

function buildAllowedOrigins(clientUrl: string, corsOrigin?: string): string[] {
  const candidates = [
    clientUrl,
    ...(corsOrigin ? corsOrigin.split(',').map((item) => item.trim()) : []),
  ].filter(Boolean);

  const unique = new Set<string>();
  for (const origin of candidates) {
    try {
      const normalized = new URL(origin).origin;
      unique.add(normalized);
    } catch {
      console.error(`Invalid CORS origin ignored: ${origin}`);
    }
  }
  return Array.from(unique);
}

export const env = {
  ...parsed.data,
  COOKIE_DOMAIN: parsed.data.COOKIE_DOMAIN || undefined,
  DATABASE_URL: parsed.data.DATABASE_URL || undefined,
  JWT_ACCESS_SECRET: parsed.data.JWT_ACCESS_SECRET || undefined,
  JWT_REFRESH_SECRET: parsed.data.JWT_REFRESH_SECRET || undefined,
  allowedOrigins: buildAllowedOrigins(
    parsed.data.CLIENT_URL,
    parsed.data.CORS_ORIGIN
  ),
};
