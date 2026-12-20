import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import {
  chargerIdParamSchema,
  listChargersQuerySchema,
  type CreateChargerInput,
  type UpdateChargerInput,
} from './charger.schema';
import {
  createCharger,
  deleteOwnedCharger,
  getPublicChargerById,
  listPublicAvailableChargers,
  updateOwnedCharger,
} from './charger.service';

function parseChargerId(req: Request): string {
  const parsed = chargerIdParamSchema.safeParse({ id: req.params.id });
  if (!parsed.success) {
    throw parsed.error;
  }
  return parsed.data.id;
}

export async function createChargerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const charger = await createCharger(
      req.auth.userId,
      req.body as CreateChargerInput
    );

    res.status(201).json({
      success: true,
      data: { charger },
    });
  } catch (error) {
    next(error);
  }
}

export async function listPublicChargersController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsedQuery = listChargersQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      throw parsedQuery.error;
    }

    const result = await listPublicAvailableChargers(parsedQuery.data);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPublicChargerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const chargerId = parseChargerId(req);
    const charger = await getPublicChargerById(chargerId, req.auth);
    res.status(200).json({
      success: true,
      data: { charger },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateChargerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const chargerId = parseChargerId(req);
    const charger = await updateOwnedCharger(
      req.auth.userId,
      chargerId,
      req.body as UpdateChargerInput
    );

    res.status(200).json({
      success: true,
      data: { charger },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteChargerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const chargerId = parseChargerId(req);
    await deleteOwnedCharger(req.auth.userId, chargerId);

    res.status(200).json({
      success: true,
      message: 'Charger deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
