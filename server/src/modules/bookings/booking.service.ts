import crypto from 'crypto';
import {
  BookingStatus,
  Prisma,
  PricingType,
  type Booking,
  type ConnectorType,
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { timeToMinutes } from '../availability/availability.schema';
import {
  getCurrentIstDateAndMinutes,
  normalizeAvailabilityExceptions,
  normalizeWeeklySchedule,
  resolveEffectiveScheduleForDate,
} from '../availability/availability.service';
import { requireOnboardedHost } from '../host/host.service';
import {
  notifyBookingCancelled,
  notifyBookingCompleted,
  notifyBookingConfirmed,
  notifyBookingCreated,
  notifyBookingRejected,
} from '../notifications/notification.service';
import type { CreateBookingInput } from './booking.schema';

export interface SafeBookingParticipant {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

export interface SafeBooking {
  id: string;
  bookingNumber: string;
  customerId: string;
  hostId: string;
  chargerId: string | null;
  chargerTitle: string;
  chargerAddress: string | null;
  isExactAddressVisible: boolean;
  chargerCity: string;
  chargerState: string;
  chargerPinCode: string;
  connectorType: ConnectorType;
  chargerPowerKw: number;
  bookingDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  pricingType: PricingType;
  unitPrice: number;
  estimatedEnergyKwh: number | null;
  totalAmount: number;
  isEstimatedPricing: boolean;
  status: BookingStatus;
  customerNote: string | null;
  hostNote: string | null;
  cancelledBy: string | null;
  hasReview: boolean;
  reviewId: string | null;
  createdAt: Date;
  updatedAt: Date;
  customer?: SafeBookingParticipant;
  host?: SafeBookingParticipant;
}

type BookingWithParticipants = Booking & {
  customer?: SafeBookingParticipant;
  host?: SafeBookingParticipant;
  review?: { id: string } | null;
};

export interface BookingVisibilityOptions {
  viewerUserId?: string;
  includeExactAddress?: boolean;
}

export function canViewerSeeExactBookingAddress(
  booking: Pick<Booking, 'customerId' | 'hostId' | 'status'>,
  options?: BookingVisibilityOptions
): boolean {
  if (options?.includeExactAddress) {
    return true;
  }
  const viewerUserId = options?.viewerUserId;
  if (!viewerUserId) {
    return false;
  }
  if (viewerUserId === booking.hostId) {
    return true;
  }
  return (
    viewerUserId === booking.customerId &&
    booking.status === BookingStatus.CONFIRMED
  );
}

export function toSafeBooking(
  booking: BookingWithParticipants,
  options?: BookingVisibilityOptions
): SafeBooking {
  const isExactAddressVisible = canViewerSeeExactBookingAddress(
    booking,
    options
  );

  return {
    id: booking.id,
    bookingNumber: booking.bookingNumber,
    customerId: booking.customerId,
    hostId: booking.hostId,
    chargerId: booking.chargerId,
    chargerTitle: booking.chargerTitleSnapshot,
    chargerAddress: isExactAddressVisible
      ? booking.chargerAddressSnapshot
      : null,
    isExactAddressVisible,
    chargerCity: booking.chargerCitySnapshot,
    chargerState: booking.chargerStateSnapshot,
    chargerPinCode: booking.chargerPinCodeSnapshot,
    connectorType: booking.connectorTypeSnapshot,
    chargerPowerKw: booking.chargerPowerKwSnapshot,
    bookingDate: booking.bookingDate,
    startTime: booking.startTime,
    endTime: booking.endTime,
    durationMinutes: booking.durationMinutes,
    pricingType: booking.pricingType,
    unitPrice: Number(booking.unitPrice),
    estimatedEnergyKwh: booking.estimatedEnergyKwh,
    totalAmount: Number(booking.totalAmount),
    isEstimatedPricing: booking.pricingType === PricingType.PER_KWH,
    status: booking.status,
    customerNote: booking.customerNote,
    hostNote: booking.hostNote,
    cancelledBy: booking.cancelledBy,
    hasReview: Boolean(booking.review),
    reviewId: booking.review?.id ?? null,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
    ...(booking.customer ? { customer: booking.customer } : {}),
    ...(booking.host ? { host: booking.host } : {}),
  };
}

const PARTICIPANT_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
} as const;

function generateBookingNumber(bookingDate: string): string {
  const datePart = bookingDate.replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VS-${datePart}-${randomPart}`;
}

export async function createBooking(
  customerId: string,
  input: CreateBookingInput
): Promise<SafeBooking> {
  const reqStartMinutes = timeToMinutes(input.startTime);
  const reqEndMinutes = timeToMinutes(input.endTime);
  const durationMinutes = reqEndMinutes - reqStartMinutes;

  const nowIst = getCurrentIstDateAndMinutes();
  if (
    input.bookingDate < nowIst.date ||
    (input.bookingDate === nowIst.date && reqStartMinutes <= nowIst.minutes)
  ) {
    throw new AppError(
      'Booking date and start time must be in the future (Asia/Kolkata)',
      400,
      'BOOKING_IN_PAST'
    );
  }

  const safeBooking = await prisma.$transaction(
    async (tx) => {
      const locked = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM chargers WHERE id = ${input.chargerId} FOR UPDATE
      `;
      if (locked.length === 0) {
        throw new AppError('Charger not found', 404, 'CHARGER_NOT_FOUND');
      }

      const charger = await tx.charger.findUnique({
        where: { id: input.chargerId },
        include: {
          hostProfile: {
            select: {
              userId: true,
              user: { select: { isActive: true, isSuspended: true } },
            },
          },
          weeklyDays: {
            include: { slots: true },
          },
          availabilityExceptions: {
            include: { slots: true },
          },
        },
      });

      if (!charger) {
        throw new AppError('Charger not found', 404, 'CHARGER_NOT_FOUND');
      }

      if (charger.hostProfile.userId === customerId) {
        throw new AppError(
          'You cannot book your own charger',
          400,
          'CANNOT_BOOK_OWN_CHARGER'
        );
      }

      if (
        !charger.isAvailable ||
        charger.isModeratedHidden ||
        !charger.hostProfile.user.isActive ||
        charger.hostProfile.user.isSuspended
      ) {
        throw new AppError(
          'This charger is currently unavailable for booking',
          400,
          'CHARGER_UNAVAILABLE'
        );
      }

      const weeklySchedule = normalizeWeeklySchedule(charger.weeklyDays);
      const exceptions = normalizeAvailabilityExceptions(
        charger.availabilityExceptions
      );
      const effective = resolveEffectiveScheduleForDate(
        weeklySchedule,
        exceptions,
        input.bookingDate
      );

      if (!effective.isAvailable || effective.slots.length === 0) {
        throw new AppError(
          effective.source === 'EXCEPTION'
            ? 'Charger is marked unavailable on the selected date'
            : 'Charger is not available on the selected day of week',
          400,
          'OUTSIDE_AVAILABILITY'
        );
      }

      const fitsInsideSlot = effective.slots.some(
        (slot) =>
          timeToMinutes(slot.startTime) <= reqStartMinutes &&
          reqEndMinutes <= timeToMinutes(slot.endTime)
      );

      if (!fitsInsideSlot) {
        throw new AppError(
          'Requested booking time falls outside the charger availability window',
          400,
          'OUTSIDE_AVAILABILITY'
        );
      }

      const existingBookings = await tx.booking.findMany({
        where: {
          chargerId: charger.id,
          bookingDate: input.bookingDate,
          status: {
            in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
          },
        },
        select: {
          startTime: true,
          endTime: true,
        },
      });

      const hasOverlap = existingBookings.some(
        (b) =>
          timeToMinutes(b.startTime) < reqEndMinutes &&
          timeToMinutes(b.endTime) > reqStartMinutes
      );

      if (hasOverlap) {
        throw new AppError(
          'Selected time slot overlaps an existing pending or confirmed booking',
          409,
          'BOOKING_OVERLAP'
        );
      }

      const unitPrice = Number(charger.price);
      let estimatedEnergyKwh: number | null = null;
      let totalAmount: number;

      if (charger.pricingType === PricingType.PER_HOUR) {
        const durationHours = durationMinutes / 60;
        totalAmount = Number((durationHours * unitPrice).toFixed(2));
      } else {
        if (
          input.estimatedEnergyKwh === undefined ||
          !Number.isFinite(input.estimatedEnergyKwh) ||
          input.estimatedEnergyKwh <= 0
        ) {
          throw new AppError(
            'Estimated energy (kWh) is required for per-kWh chargers',
            400,
            'VALIDATION_ERROR'
          );
        }
        estimatedEnergyKwh = Number(input.estimatedEnergyKwh.toFixed(2));
        totalAmount = Number((estimatedEnergyKwh * unitPrice).toFixed(2));
      }

      const created = await tx.booking.create({
        data: {
          bookingNumber: generateBookingNumber(input.bookingDate),
          customerId,
          hostId: charger.hostProfile.userId,
          chargerId: charger.id,
          chargerTitleSnapshot: charger.title,
          chargerAddressSnapshot: charger.address,
          chargerCitySnapshot: charger.city,
          chargerStateSnapshot: charger.state,
          chargerPinCodeSnapshot: charger.pinCode,
          connectorTypeSnapshot: charger.connectorType,
          chargerPowerKwSnapshot: charger.chargerPowerKw,
          bookingDate: input.bookingDate,
          startTime: input.startTime,
          endTime: input.endTime,
          durationMinutes,
          pricingType: charger.pricingType,
          unitPrice,
          estimatedEnergyKwh,
          totalAmount,
          status: BookingStatus.PENDING,
          customerNote: input.customerNote ?? null,
        },
        include: {
          customer: { select: PARTICIPANT_SELECT },
          host: { select: PARTICIPANT_SELECT },
        },
      });

      return toSafeBooking(created, { viewerUserId: customerId });
    },
    { timeout: 15000 }
  );

  await notifyBookingCreated({
    bookingId: safeBooking.id,
    chargerId: safeBooking.chargerId,
    hostId: safeBooking.hostId,
    customerId: safeBooking.customerId,
    customerName: safeBooking.customer?.name ?? 'A customer',
    chargerTitle: safeBooking.chargerTitle,
    bookingDate: safeBooking.bookingDate,
    startTime: safeBooking.startTime,
    endTime: safeBooking.endTime,
  });

  return safeBooking;
}

export async function listCustomerBookings(
  customerId: string
): Promise<SafeBooking[]> {
  const bookings = await prisma.booking.findMany({
    where: { customerId },
    orderBy: [{ createdAt: 'desc' }],
    include: {
      customer: { select: PARTICIPANT_SELECT },
      host: { select: PARTICIPANT_SELECT },
      review: { select: { id: true } },
    },
  });

  return bookings.map((b) => toSafeBooking(b, { viewerUserId: customerId }));
}

export async function listHostBookings(
  hostUserId: string
): Promise<SafeBooking[]> {
  await requireOnboardedHost(hostUserId);

  const bookings = await prisma.booking.findMany({
    where: { hostId: hostUserId },
    orderBy: [{ createdAt: 'desc' }],
    include: {
      customer: { select: PARTICIPANT_SELECT },
      host: { select: PARTICIPANT_SELECT },
    },
  });

  return bookings.map((b) => toSafeBooking(b, { viewerUserId: hostUserId }));
}

export async function getBookingByIdForParticipant(
  userId: string,
  bookingId: string
): Promise<SafeBooking> {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      customer: { select: PARTICIPANT_SELECT },
      host: { select: PARTICIPANT_SELECT },
      review: { select: { id: true } },
    },
  });

  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  if (booking.customerId !== userId && booking.hostId !== userId) {
    throw new AppError(
      'You do not have permission to view this booking',
      403,
      'FORBIDDEN'
    );
  }

  return toSafeBooking(booking, { viewerUserId: userId });
}

async function transitionHostBookingStatus(params: {
  hostUserId: string;
  bookingId: string;
  expectedStatus: BookingStatus;
  nextStatus: BookingStatus;
  invalidMessage: (currentStatus: BookingStatus) => string;
  hostNote?: string;
}): Promise<SafeBooking> {
  await requireOnboardedHost(params.hostUserId);

  try {
    const updated = await prisma.booking.update({
      where: {
        id: params.bookingId,
        hostId: params.hostUserId,
        status: params.expectedStatus,
      },
      data: {
        status: params.nextStatus,
        ...(params.hostNote !== undefined ? { hostNote: params.hostNote } : {}),
      },
      include: {
        customer: { select: PARTICIPANT_SELECT },
        host: { select: PARTICIPANT_SELECT },
      },
    });
    return toSafeBooking(updated, { viewerUserId: params.hostUserId });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      const booking = await prisma.booking.findUnique({
        where: { id: params.bookingId },
        select: { id: true, hostId: true, status: true },
      });
      if (!booking) {
        throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
      }
      if (booking.hostId !== params.hostUserId) {
        throw new AppError(
          'Only the charger host can perform this action',
          403,
          'FORBIDDEN'
        );
      }
      throw new AppError(
        params.invalidMessage(booking.status),
        400,
        'INVALID_STATUS_TRANSITION'
      );
    }
    throw error;
  }
}

export async function confirmBooking(
  hostUserId: string,
  bookingId: string,
  hostNote?: string
): Promise<SafeBooking> {
  const safeBooking = await transitionHostBookingStatus({
    hostUserId,
    bookingId,
    expectedStatus: BookingStatus.PENDING,
    nextStatus: BookingStatus.CONFIRMED,
    invalidMessage: (status) => `Cannot confirm a booking with status ${status}`,
    hostNote,
  });

  await notifyBookingConfirmed({
    bookingId: safeBooking.id,
    bookingNumber: safeBooking.bookingNumber,
    chargerId: safeBooking.chargerId,
    customerId: safeBooking.customerId,
    hostId: safeBooking.hostId,
    chargerTitle: safeBooking.chargerTitle,
    bookingDate: safeBooking.bookingDate,
    startTime: safeBooking.startTime,
    endTime: safeBooking.endTime,
  });

  return safeBooking;
}

export async function rejectBooking(
  hostUserId: string,
  bookingId: string,
  hostNote?: string
): Promise<SafeBooking> {
  const safeBooking = await transitionHostBookingStatus({
    hostUserId,
    bookingId,
    expectedStatus: BookingStatus.PENDING,
    nextStatus: BookingStatus.REJECTED,
    invalidMessage: (status) => `Cannot reject a booking with status ${status}`,
    hostNote,
  });

  await notifyBookingRejected({
    bookingId: safeBooking.id,
    bookingNumber: safeBooking.bookingNumber,
    chargerId: safeBooking.chargerId,
    customerId: safeBooking.customerId,
    hostId: safeBooking.hostId,
    chargerTitle: safeBooking.chargerTitle,
    bookingDate: safeBooking.bookingDate,
    startTime: safeBooking.startTime,
    endTime: safeBooking.endTime,
  });

  return safeBooking;
}

export async function cancelBooking(
  userId: string,
  bookingId: string,
  reason?: string
): Promise<SafeBooking> {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  const isCustomer = booking.customerId === userId;
  const isHost = booking.hostId === userId;

  if (!isCustomer && !isHost) {
    throw new AppError(
      'You do not have permission to cancel this booking',
      403,
      'FORBIDDEN'
    );
  }

  if (
    booking.status !== BookingStatus.PENDING &&
    booking.status !== BookingStatus.CONFIRMED
  ) {
    throw new AppError(
      `Cannot cancel a booking with status ${booking.status}`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  const cancelledBy: 'HOST' | 'CUSTOMER' = isHost ? 'HOST' : 'CUSTOMER';
  let safeBooking: SafeBooking;

  try {
    const updated = await prisma.booking.update({
      where: {
        id: bookingId,
        status: {
          in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        },
      },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledBy,
        ...(isHost && reason !== undefined ? { hostNote: reason } : {}),
        ...(isCustomer && reason !== undefined && !booking.customerNote
          ? { customerNote: reason }
          : {}),
      },
      include: {
        customer: { select: PARTICIPANT_SELECT },
        host: { select: PARTICIPANT_SELECT },
      },
    });
    safeBooking = toSafeBooking(updated, { viewerUserId: userId });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new AppError(
        'Booking status changed concurrently; please refresh and retry',
        409,
        'INVALID_STATUS_TRANSITION'
      );
    }
    throw error;
  }

  await notifyBookingCancelled({
    bookingId: safeBooking.id,
    bookingNumber: safeBooking.bookingNumber,
    chargerId: safeBooking.chargerId,
    customerId: safeBooking.customerId,
    customerName: safeBooking.customer?.name ?? 'The customer',
    hostId: safeBooking.hostId,
    cancelledBy,
    chargerTitle: safeBooking.chargerTitle,
    bookingDate: safeBooking.bookingDate,
    startTime: safeBooking.startTime,
    endTime: safeBooking.endTime,
  });

  return safeBooking;
}

export async function completeBooking(
  hostUserId: string,
  bookingId: string,
  hostNote?: string
): Promise<SafeBooking> {
  const safeBooking = await transitionHostBookingStatus({
    hostUserId,
    bookingId,
    expectedStatus: BookingStatus.CONFIRMED,
    nextStatus: BookingStatus.COMPLETED,
    invalidMessage: (status) =>
      `Only confirmed bookings can be marked completed (current status: ${status})`,
    hostNote,
  });

  await notifyBookingCompleted({
    bookingId: safeBooking.id,
    bookingNumber: safeBooking.bookingNumber,
    chargerId: safeBooking.chargerId,
    customerId: safeBooking.customerId,
    hostId: safeBooking.hostId,
    chargerTitle: safeBooking.chargerTitle,
  });

  return safeBooking;
}
