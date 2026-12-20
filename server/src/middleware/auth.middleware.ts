import type { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/appError';
import { verifyAccessToken } from '../utils/auth.utils';

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, isActive: true, isSuspended: true },
    });

    if (!user) {
      next(new AppError('User account not found', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!user.isActive || user.isSuspended) {
      next(
        new AppError(
          user.isSuspended
            ? 'User account is suspended'
            : 'User account is deactivated',
          403,
          user.isSuspended ? 'ACCOUNT_SUSPENDED' : 'ACCOUNT_DISABLED'
        )
      );
      return;
    }

    req.auth = {
      userId: user.id,
      role: user.role,
    };
    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.auth = undefined;
    next();
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    req.auth = undefined;
    next();
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, isActive: true, isSuspended: true },
    });

    if (user && user.isActive && !user.isSuspended) {
      req.auth = {
        userId: user.id,
        role: user.role,
      };
    } else {
      req.auth = undefined;
    }
    next();
  } catch {
    // Public endpoints gracefully degrade to anonymous when an unverified/expired optional token is supplied
    req.auth = undefined;
    next();
  }
}

export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!allowedRoles.includes(req.auth.role)) {
      next(
        new AppError(
          'You do not have permission to access this resource',
          403,
          'FORBIDDEN'
        )
      );
      return;
    }

    next();
  };
}

export const requireAdmin = requireRole(Role.ADMIN);
