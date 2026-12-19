import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import {
  adminUuidParamSchema,
  listAdminActivityQuerySchema,
  listAdminBookingsQuerySchema,
  listAdminChargersQuerySchema,
  listAdminHostsQuerySchema,
  listAdminReviewsQuerySchema,
  listAdminUsersQuerySchema,
  type ModerateActionInput,
} from './admin.schema';
import {
  getAdminBookingDetails,
  getAdminChargerDetails,
  getAdminDashboardStats,
  getAdminHostDetails,
  getAdminUserDetails,
  listAdminActivityLogs,
  listAdminBookings,
  listAdminChargers,
  listAdminHosts,
  listAdminReviews,
  listAdminUsers,
  moderateChargerListing,
  moderateReviewRecord,
  reactivateHostAccount,
  reactivateUserAccount,
  suspendHostAccount,
  suspendUserAccount,
} from './admin.service';

function requireAdminId(req: Request): string {
  if (!req.auth) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }
  return req.auth.userId;
}

function parseUuidParam(req: Request): string {
  const parsed = adminUuidParamSchema.safeParse({ id: req.params.id });
  if (!parsed.success) {
    throw parsed.error;
  }
  return parsed.data.id;
}

export async function getAdminDashboardController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await getAdminDashboardStats();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function listAdminUsersController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = listAdminUsersQuerySchema.safeParse(req.query);
    if (!parsed.success) throw parsed.error;

    const data = await listAdminUsers(parsed.data);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getAdminUserDetailsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseUuidParam(req);
    const data = await getAdminUserDetails(id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function suspendUserController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const adminId = requireAdminId(req);
    const id = parseUuidParam(req);
    const { reason } = req.body as { reason: string };

    const user = await suspendUserAccount(adminId, id, reason);
    res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function reactivateUserController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const adminId = requireAdminId(req);
    const id = parseUuidParam(req);
    const { reason } = (req.body ?? {}) as { reason?: string };

    const user = await reactivateUserAccount(adminId, id, reason);
    res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function listAdminHostsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = listAdminHostsQuerySchema.safeParse(req.query);
    if (!parsed.success) throw parsed.error;

    const data = await listAdminHosts(parsed.data);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getAdminHostDetailsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseUuidParam(req);
    const data = await getAdminHostDetails(id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function suspendHostController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const adminId = requireAdminId(req);
    const id = parseUuidParam(req);
    const { reason } = req.body as { reason: string };

    const user = await suspendHostAccount(adminId, id, reason);
    res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function reactivateHostController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const adminId = requireAdminId(req);
    const id = parseUuidParam(req);
    const { reason } = (req.body ?? {}) as { reason?: string };

    const user = await reactivateHostAccount(adminId, id, reason);
    res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function listAdminChargersController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = listAdminChargersQuerySchema.safeParse(req.query);
    if (!parsed.success) throw parsed.error;

    const data = await listAdminChargers(parsed.data);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getAdminChargerDetailsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseUuidParam(req);
    const data = await getAdminChargerDetails(id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function moderateChargerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const adminId = requireAdminId(req);
    const id = parseUuidParam(req);

    const charger = await moderateChargerListing(
      adminId,
      id,
      req.body as ModerateActionInput
    );
    res.status(200).json({ success: true, data: { charger } });
  } catch (error) {
    next(error);
  }
}

export async function listAdminBookingsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = listAdminBookingsQuerySchema.safeParse(req.query);
    if (!parsed.success) throw parsed.error;

    const data = await listAdminBookings(parsed.data);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getAdminBookingDetailsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseUuidParam(req);
    const booking = await getAdminBookingDetails(id);
    res.status(200).json({ success: true, data: { booking } });
  } catch (error) {
    next(error);
  }
}

export async function listAdminReviewsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = listAdminReviewsQuerySchema.safeParse(req.query);
    if (!parsed.success) throw parsed.error;

    const data = await listAdminReviews(parsed.data);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function moderateReviewController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const adminId = requireAdminId(req);
    const id = parseUuidParam(req);

    const review = await moderateReviewRecord(
      adminId,
      id,
      req.body as ModerateActionInput
    );
    res.status(200).json({ success: true, data: { review } });
  } catch (error) {
    next(error);
  }
}

export async function listAdminActivityController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = listAdminActivityQuerySchema.safeParse(req.query);
    if (!parsed.success) throw parsed.error;

    const data = await listAdminActivityLogs(parsed.data);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
