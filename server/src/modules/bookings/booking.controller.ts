import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import {
  bookingIdParamSchema,
  type CancelBookingInput,
  type CreateBookingInput,
  type HostActionNoteInput,
} from './booking.schema';
import {
  cancelBooking,
  completeBooking,
  confirmBooking,
  createBooking,
  getBookingByIdForParticipant,
  listCustomerBookings,
  listHostBookings,
  rejectBooking,
} from './booking.service';

function parseBookingId(req: Request): string {
  const parsed = bookingIdParamSchema.safeParse({ id: req.params.id });
  if (!parsed.success) {
    throw parsed.error;
  }
  return parsed.data.id;
}

export async function createBookingController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const booking = await createBooking(
      req.auth.userId,
      req.body as CreateBookingInput
    );

    res.status(201).json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyBookingsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const bookings = await listCustomerBookings(req.auth.userId);
    res.status(200).json({
      success: true,
      data: { bookings },
    });
  } catch (error) {
    next(error);
  }
}

export async function getHostBookingsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const bookings = await listHostBookings(req.auth.userId);
    res.status(200).json({
      success: true,
      data: { bookings },
    });
  } catch (error) {
    next(error);
  }
}

export async function getBookingByIdController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const bookingId = parseBookingId(req);
    const booking = await getBookingByIdForParticipant(
      req.auth.userId,
      bookingId
    );

    res.status(200).json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
}

export async function confirmBookingController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const bookingId = parseBookingId(req);
    const { hostNote } = (req.body ?? {}) as HostActionNoteInput;
    const booking = await confirmBooking(req.auth.userId, bookingId, hostNote);

    res.status(200).json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
}

export async function rejectBookingController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const bookingId = parseBookingId(req);
    const { hostNote } = (req.body ?? {}) as HostActionNoteInput;
    const booking = await rejectBooking(req.auth.userId, bookingId, hostNote);

    res.status(200).json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
}

export async function cancelBookingController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const bookingId = parseBookingId(req);
    const { reason } = (req.body ?? {}) as CancelBookingInput;
    const booking = await cancelBooking(req.auth.userId, bookingId, reason);

    res.status(200).json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
}

export async function completeBookingController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const bookingId = parseBookingId(req);
    const { hostNote } = (req.body ?? {}) as HostActionNoteInput;
    const booking = await completeBooking(
      req.auth.userId,
      bookingId,
      hostNote
    );

    res.status(200).json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
}
