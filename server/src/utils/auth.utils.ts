import crypto from 'crypto';
import bcrypt from 'bcrypt';
import type { CookieOptions } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from './appError';

export const REFRESH_COOKIE_NAME = 'ev_refresh_token';
const BCRYPT_SALT_ROUNDS = 10;

export interface AccessTokenPayload {
  sub: string;
  role: Role;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  tokenId: string;
  familyId: string;
  type: 'refresh';
}

function requireSecret(secret: string | undefined, name: string): string {
  if (!secret) {
    throw new AppError(
      `Server configuration error: ${name} is not set`,
      500,
      'SERVER_CONFIG_ERROR'
    );
  }
  return secret;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function parseDurationToMs(duration: string): number {
  const trimmed = duration.trim();
  const match = /^(\d+)([smhd])$/i.exec(trimmed);
  if (!match) {
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric) && numeric > 0) {
      return numeric * 1000;
    }
    return 7 * 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  switch (unit) {
    case 's':
      return value * 1000;
    case 'm':
      return value * 60 * 1000;
    case 'h':
      return value * 60 * 60 * 1000;
    case 'd':
      return value * 24 * 60 * 60 * 1000;
    default:
      return 7 * 24 * 60 * 60 * 1000;
  }
}

export function signAccessToken(userId: string, role: Role): string {
  const secret = requireSecret(env.JWT_ACCESS_SECRET, 'JWT_ACCESS_SECRET');
  const options: SignOptions = {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign({ sub: userId, role, type: 'access' }, secret, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const secret = requireSecret(env.JWT_ACCESS_SECRET, 'JWT_ACCESS_SECRET');
  try {
    const decoded = jwt.verify(token, secret) as AccessTokenPayload;
    if (!decoded?.sub || decoded.type !== 'access') {
      throw new AppError('Invalid access token', 401, 'INVALID_ACCESS_TOKEN');
    }
    return decoded;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      'Invalid or expired access token',
      401,
      'INVALID_ACCESS_TOKEN'
    );
  }
}

export function signRefreshToken(
  userId: string,
  tokenId: string,
  familyId: string
): string {
  const secret = requireSecret(env.JWT_REFRESH_SECRET, 'JWT_REFRESH_SECRET');
  const options: SignOptions = {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(
    { sub: userId, tokenId, familyId, type: 'refresh' },
    secret,
    options
  );
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const secret = requireSecret(env.JWT_REFRESH_SECRET, 'JWT_REFRESH_SECRET');
  try {
    const decoded = jwt.verify(token, secret) as RefreshTokenPayload;
    if (
      !decoded?.sub ||
      !decoded?.tokenId ||
      !decoded?.familyId ||
      decoded.type !== 'refresh'
    ) {
      throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }
    return decoded;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      'Invalid or expired refresh token',
      401,
      'INVALID_REFRESH_TOKEN'
    );
  }
}

function resolveCookieSecure(): boolean {
  if (env.COOKIE_SECURE === 'true') return true;
  if (env.COOKIE_SECURE === 'false') return false;
  return env.NODE_ENV === 'production' || env.COOKIE_SAME_SITE === 'none';
}

export function getRefreshCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: resolveCookieSecure(),
    sameSite: env.COOKIE_SAME_SITE,
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
    path: '/api/auth',
    maxAge: parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN),
  };
}

export function getClearRefreshCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: resolveCookieSecure(),
    sameSite: env.COOKIE_SAME_SITE,
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
    path: '/api/auth',
  };
}
