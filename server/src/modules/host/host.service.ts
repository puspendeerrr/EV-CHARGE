import { BookingStatus, type HostProfile } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { toSafeUser, type SafeUser } from '../auth/auth.service';
import { toSafeBooking, type SafeBooking } from '../bookings/booking.service';
import { toSafeCharger, type SafeCharger } from '../chargers/charger.service';
import {
  computeRatingSummary,
  toPublicReviewDto,
  type PublicReviewDto,
  type RatingSummary,
} from '../reviews/review.service';
import type { HostOnboardingInput } from './host.schema';

export interface SafeHostProfile {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  acceptedTerms: boolean;
  termsAcceptedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface HostOnboardingResult {
  user: SafeUser;
  hostProfile: SafeHostProfile;
}

export interface HostDashboardSummary {
  user: SafeUser;
  hostProfile: SafeHostProfile;
  stats: {
    totalChargers: number;
    pendingBookingRequests: number;
    totalEarningsInr: number;
  };
  chargers: SafeCharger[];
  bookingRequests: SafeBooking[];
  earningsHistory: [];
  ratingSummary: RatingSummary;
  recentReviews: PublicReviewDto[];
}

export function toSafeHostProfile(profile: HostProfile): SafeHostProfile {
  return {
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName,
    phone: profile.phone,
    addressLine: profile.addressLine,
    city: profile.city,
    state: profile.state,
    pinCode: profile.pinCode,
    acceptedTerms: profile.acceptedTerms,
    termsAcceptedAt: profile.termsAcceptedAt,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export async function submitHostOnboarding(
  userId: string,
  input: HostOnboardingInput
): Promise<HostOnboardingResult> {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      include: { hostProfile: true },
    });

    if (!user) {
      throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403, 'ACCOUNT_DISABLED');
    }

    if (user.isHostOnboarded || user.hostProfile) {
      throw new AppError(
        'Host onboarding has already been completed for this account',
        409,
        'HOST_ALREADY_ONBOARDED'
      );
    }

    const hostProfile = await tx.hostProfile.create({
      data: {
        userId: user.id,
        fullName: input.fullName,
        phone: input.phone,
        addressLine: input.addressLine,
        city: input.city,
        state: input.state,
        pinCode: input.pinCode,
        acceptedTerms: true,
        termsAcceptedAt: new Date(),
      },
    });

    const updatedUser = await tx.user.update({
      where: { id: user.id },
      data: {
        isHostOnboarded: true,
      },
    });

    return {
      user: toSafeUser(updatedUser),
      hostProfile: toSafeHostProfile(hostProfile),
    };
  });
}

export async function requireOnboardedHost(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { hostProfile: true },
  });

  if (!user) {
    throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
  }

  if (!user.isActive || user.isSuspended) {
    throw new AppError(
      user.isSuspended ? 'Account is suspended' : 'Account is deactivated',
      403,
      user.isSuspended ? 'ACCOUNT_SUSPENDED' : 'ACCOUNT_DISABLED'
    );
  }

  if (!user.isHostOnboarded || !user.hostProfile) {
    throw new AppError(
      'Host onboarding must be completed before accessing host resources',
      403,
      'HOST_ONBOARDING_REQUIRED'
    );
  }

  return {
    user,
    hostProfile: user.hostProfile,
  };
}

export async function getOwnHostProfile(
  userId: string
): Promise<SafeHostProfile> {
  const { hostProfile } = await requireOnboardedHost(userId);
  return toSafeHostProfile(hostProfile);
}

export async function getHostDashboardSummary(
  userId: string
): Promise<HostDashboardSummary> {
  const { user, hostProfile } = await requireOnboardedHost(userId);
  const [chargers, rawBookings, rawReviews] = await Promise.all([
    prisma.charger.findMany({
      where: { hostProfileId: hostProfile.id },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.booking.findMany({
      where: { hostId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        customer: {
          select: { id: true, name: true, email: true, phone: true },
        },
        host: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    }),
    prisma.review.findMany({
      where: { hostId: userId, isHidden: false },
      orderBy: { createdAt: 'desc' },
      include: {
        customer: {
          select: { name: true },
        },
      },
    }),
  ]);

  const bookingRequests = rawBookings.map((b) =>
    toSafeBooking(b, { viewerUserId: userId })
  );
  const pendingBookingRequests = bookingRequests.filter(
    (b) => b.status === BookingStatus.PENDING
  ).length;
  const ratingSummary = computeRatingSummary(rawReviews.map((r) => r.rating));
  const recentReviews = rawReviews.slice(0, 5).map(toPublicReviewDto);

  return {
    user: toSafeUser(user),
    hostProfile: toSafeHostProfile(hostProfile),
    stats: {
      totalChargers: chargers.length,
      pendingBookingRequests,
      totalEarningsInr: 0,
    },
    chargers: chargers.map(toSafeCharger),
    bookingRequests,
    earningsHistory: [],
    ratingSummary,
    recentReviews,
  };
}
