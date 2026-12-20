import crypto from 'crypto';
import { Role, type User } from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import {
  hashPassword,
  hashToken,
  parseDurationToMs,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
} from '../../utils/auth.utils';
import type { LoginInput, RegisterInput } from './auth.schema';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  isHostOnboarded: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
}

export interface RequestMeta {
  userAgent?: string;
  ipAddress?: string;
}

export interface AuthSessionResult {
  accessToken: string;
  refreshToken: string;
  user: SafeUser;
}

export function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isHostOnboarded: user.isHostOnboarded,
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt,
  };
}

function getRefreshExpiresAt(): Date {
  return new Date(Date.now() + parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN));
}

async function issueSessionTokens(
  user: User,
  meta: RequestMeta
): Promise<AuthSessionResult> {
  const tokenId = crypto.randomUUID();
  const familyId = crypto.randomUUID();
  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id, tokenId, familyId);
  const tokenHash = hashToken(refreshToken);

  await prisma.refreshToken.create({
    data: {
      id: tokenId,
      tokenHash,
      familyId,
      userId: user.id,
      expiresAt: getRefreshExpiresAt(),
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    },
  });

  return {
    accessToken,
    refreshToken,
    user: toSafeUser(user),
  };
}

export async function registerUser(
  input: RegisterInput,
  meta: RequestMeta
): Promise<AuthSessionResult> {
  const existingEmail = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existingEmail) {
    throw new AppError(
      'An account with this email already exists',
      409,
      'EMAIL_ALREADY_EXISTS'
    );
  }

  if (input.phone) {
    const existingPhone = await prisma.user.findUnique({
      where: { phone: input.phone },
      select: { id: true },
    });

    if (existingPhone) {
      throw new AppError(
        'An account with this mobile number already exists',
        409,
        'PHONE_ALREADY_EXISTS'
      );
    }
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
      passwordHash,
      role: Role.USER,
      isHostOnboarded: false,
      isEmailVerified: false,
    },
  });

  return issueSessionTokens(user, meta);
}

export async function loginUser(
  input: LoginInput,
  meta: RequestMeta
): Promise<AuthSessionResult> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new AppError(
      'Invalid email or password',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  if (!user.isActive || user.isSuspended) {
    throw new AppError(
      user.isSuspended
        ? 'Account is suspended. Contact VoltShare support.'
        : 'Account is deactivated',
      403,
      user.isSuspended ? 'ACCOUNT_SUSPENDED' : 'ACCOUNT_DISABLED'
    );
  }

  const isPasswordValid = await verifyPassword(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(
      'Invalid email or password',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  return issueSessionTokens(user, meta);
}

export async function refreshUserSession(
  rawRefreshToken: string | undefined,
  meta: RequestMeta
): Promise<AuthSessionResult> {
  if (!rawRefreshToken) {
    throw new AppError('Refresh token missing', 401, 'REFRESH_TOKEN_MISSING');
  }

  const decoded = verifyRefreshToken(rawRefreshToken);
  const incomingHash = hashToken(rawRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash: incomingHash },
    include: { user: true },
  });

  if (!storedToken) {
    throw new AppError('Invalid refresh session', 401, 'INVALID_REFRESH_TOKEN');
  }

  if (storedToken.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: {
        familyId: storedToken.familyId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
    throw new AppError(
      'Refresh token reuse detected. Session revoked.',
      401,
      'REFRESH_TOKEN_REUSED'
    );
  }

  if (storedToken.expiresAt <= new Date()) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });
    throw new AppError('Refresh token expired', 401, 'REFRESH_TOKEN_EXPIRED');
  }

  if (!storedToken.user.isActive || storedToken.user.isSuspended) {
    throw new AppError(
      storedToken.user.isSuspended
        ? 'Account is suspended'
        : 'Account is deactivated',
      403,
      storedToken.user.isSuspended ? 'ACCOUNT_SUSPENDED' : 'ACCOUNT_DISABLED'
    );
  }

  const newTokenId = crypto.randomUUID();
  const newAccessToken = signAccessToken(
    storedToken.user.id,
    storedToken.user.role
  );
  const newRefreshToken = signRefreshToken(
    storedToken.user.id,
    newTokenId,
    decoded.familyId
  );
  const newTokenHash = hashToken(newRefreshToken);

  await prisma.$transaction(async (tx) => {
    const revoked = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
        replacedByTokenHash: newTokenHash,
      },
    });

    if (revoked.count === 0) {
      await tx.refreshToken.updateMany({
        where: {
          familyId: storedToken.familyId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
      throw new AppError(
        'Refresh token reuse detected. Session revoked.',
        401,
        'REFRESH_TOKEN_REUSED'
      );
    }

    await tx.refreshToken.create({
      data: {
        id: newTokenId,
        tokenHash: newTokenHash,
        familyId: storedToken.familyId,
        userId: storedToken.user.id,
        expiresAt: getRefreshExpiresAt(),
        userAgent: meta.userAgent,
        ipAddress: meta.ipAddress,
      },
    });
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: toSafeUser(storedToken.user),
  };
}

export async function logoutUser(
  rawRefreshToken: string | undefined
): Promise<void> {
  if (!rawRefreshToken) {
    return;
  }

  const tokenHash = hashToken(rawRefreshToken);
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export async function getCurrentUser(userId: string): Promise<SafeUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  if (!user.isActive || user.isSuspended) {
    throw new AppError(
      user.isSuspended
        ? 'Account is suspended. Contact VoltShare support.'
        : 'Account is deactivated',
      403,
      user.isSuspended ? 'ACCOUNT_SUSPENDED' : 'ACCOUNT_DISABLED'
    );
  }

  return toSafeUser(user);
}
