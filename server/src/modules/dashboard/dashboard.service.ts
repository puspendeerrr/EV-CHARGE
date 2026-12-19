import { BookingStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { toSafeUser, type SafeUser } from '../auth/auth.service';
import { listCustomerBookings, type SafeBooking } from '../bookings/booking.service';
import {
  toSafeHostProfile,
  type SafeHostProfile,
} from '../host/host.service';

export interface CustomerDashboardSummary {
  user: SafeUser;
  hostProfile: SafeHostProfile | null;
  summary: {
    upcomingBookingsCount: number;
    savedChargersCount: number;
  };
  bookings: SafeBooking[];
  savedChargers: [];
}

export async function getCustomerDashboardSummary(
  userId: string
): Promise<CustomerDashboardSummary> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { hostProfile: true },
  });

  if (!user) {
    throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403, 'ACCOUNT_DISABLED');
  }

  const bookings = await listCustomerBookings(userId);
  const upcomingBookingsCount = bookings.filter(
    (b) =>
      b.status === BookingStatus.PENDING ||
      b.status === BookingStatus.CONFIRMED
  ).length;

  return {
    user: toSafeUser(user),
    hostProfile: user.hostProfile
      ? toSafeHostProfile(user.hostProfile)
      : null,
    summary: {
      upcomingBookingsCount,
      savedChargersCount: 0,
    },
    bookings,
    savedChargers: [],
  };
}
