import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import { getCustomerDashboardSummary } from './dashboard.service';

export async function getCustomerDashboardController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const summary = await getCustomerDashboardSummary(req.auth.userId);
    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}
