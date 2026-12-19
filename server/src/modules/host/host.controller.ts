import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import { listHostChargers } from '../chargers/charger.service';
import type { HostOnboardingInput } from './host.schema';
import {
  getHostDashboardSummary,
  getOwnHostProfile,
  submitHostOnboarding,
} from './host.service';

export async function hostOnboardingController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const result = await submitHostOnboarding(
      req.auth.userId,
      req.body as HostOnboardingInput
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getHostProfileController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const hostProfile = await getOwnHostProfile(req.auth.userId);
    res.status(200).json({
      success: true,
      data: { hostProfile },
    });
  } catch (error) {
    next(error);
  }
}

export async function getHostDashboardController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const dashboard = await getHostDashboardSummary(req.auth.userId);
    res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
}

export async function getHostChargersController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const chargers = await listHostChargers(req.auth.userId);
    res.status(200).json({
      success: true,
      data: { chargers },
    });
  } catch (error) {
    next(error);
  }
}
