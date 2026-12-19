import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import {
  chargerReviewsParamSchema,
  hostReviewsParamSchema,
  reviewIdParamSchema,
  type CreateReviewInput,
  type UpdateReviewInput,
} from './review.schema';
import {
  createReview,
  deleteOwnReview,
  listMyReviews,
  listPublicChargerReviews,
  listPublicHostReviews,
  updateOwnReview,
} from './review.service';

export async function createReviewController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const review = await createReview(
      req.auth.userId,
      req.body as CreateReviewInput
    );

    res.status(201).json({
      success: true,
      data: { review },
    });
  } catch (error) {
    next(error);
  }
}

export async function getPublicChargerReviewsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = chargerReviewsParamSchema.safeParse({
      chargerId: req.params.chargerId,
    });
    if (!parsed.success) {
      throw parsed.error;
    }

    const data = await listPublicChargerReviews(parsed.data.chargerId);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPublicHostReviewsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = hostReviewsParamSchema.safeParse({
      hostId: req.params.hostId,
    });
    if (!parsed.success) {
      throw parsed.error;
    }

    const data = await listPublicHostReviews(parsed.data.hostId);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyReviewsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const reviews = await listMyReviews(req.auth.userId);
    res.status(200).json({
      success: true,
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateReviewController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const parsed = reviewIdParamSchema.safeParse({ id: req.params.id });
    if (!parsed.success) {
      throw parsed.error;
    }

    const review = await updateOwnReview(
      req.auth.userId,
      parsed.data.id,
      req.body as UpdateReviewInput
    );

    res.status(200).json({
      success: true,
      data: { review },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteReviewController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const parsed = reviewIdParamSchema.safeParse({ id: req.params.id });
    if (!parsed.success) {
      throw parsed.error;
    }

    await deleteOwnReview(req.auth.userId, parsed.data.id);
    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
