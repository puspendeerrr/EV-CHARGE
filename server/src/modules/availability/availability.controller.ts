import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import { chargerIdParamSchema } from '../chargers/charger.schema';
import {
  availabilityQuerySchema,
  exceptionParamsSchema,
  type CreateAvailabilityExceptionInput,
  type PutWeeklyAvailabilityInput,
} from './availability.schema';
import {
  createAvailabilityException,
  deleteAvailabilityException,
  getChargerAvailability,
  replaceWeeklyAvailability,
} from './availability.service';

function parseChargerId(req: Request): string {
  const parsed = chargerIdParamSchema.safeParse({ id: req.params.id });
  if (!parsed.success) {
    throw parsed.error;
  }
  return parsed.data.id;
}

export async function getChargerAvailabilityController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const chargerId = parseChargerId(req);
    const parsedQuery = availabilityQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      throw parsedQuery.error;
    }

    const availability = await getChargerAvailability(
      chargerId,
      parsedQuery.data.date
    );

    res.status(200).json({
      success: true,
      data: availability,
    });
  } catch (error) {
    next(error);
  }
}

export async function putChargerAvailabilityController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const chargerId = parseChargerId(req);
    const availability = await replaceWeeklyAvailability(
      req.auth.userId,
      chargerId,
      req.body as PutWeeklyAvailabilityInput
    );

    res.status(200).json({
      success: true,
      data: availability,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAvailabilityExceptionController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const chargerId = parseChargerId(req);
    const exception = await createAvailabilityException(
      req.auth.userId,
      chargerId,
      req.body as CreateAvailabilityExceptionInput
    );

    res.status(201).json({
      success: true,
      data: { exception },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAvailabilityExceptionController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const parsedParams = exceptionParamsSchema.safeParse({
      id: req.params.id,
      exceptionId: req.params.exceptionId,
    });
    if (!parsedParams.success) {
      throw parsedParams.error;
    }

    await deleteAvailabilityException(
      req.auth.userId,
      parsedParams.data.id,
      parsedParams.data.exceptionId
    );

    res.status(200).json({
      success: true,
      message: 'Availability exception removed successfully',
    });
  } catch (error) {
    next(error);
  }
}
