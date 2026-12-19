import { BookingStatus, type Review } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { notifyReviewReceived } from '../notifications/notification.service';
import type { CreateReviewInput, UpdateReviewInput } from './review.schema';

export interface RatingDistribution {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
}

export interface RatingSummary {
  averageRating: number;
  totalReviews: number;
  distribution: RatingDistribution;
}

export interface PublicReviewDto {
  id: string;
  bookingId: string;
  chargerId: string | null;
  chargerTitle: string;
  hostId: string;
  rating: number;
  comment: string | null;
  reviewerName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MyReviewDto {
  id: string;
  bookingId: string;
  bookingNumber: string;
  bookingDate: string;
  chargerId: string | null;
  chargerTitle: string;
  hostId: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export function computeRatingSummary(ratings: number[]): RatingSummary {
  const distribution: RatingDistribution = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let sum = 0;
  for (const rating of ratings) {
    if (rating >= 1 && rating <= 5) {
      const key = rating as 1 | 2 | 3 | 4 | 5;
      distribution[key] += 1;
      sum += rating;
    }
  }

  const totalReviews = ratings.length;
  const averageRating =
    totalReviews === 0 ? 0 : Number((sum / totalReviews).toFixed(2));

  return {
    averageRating,
    totalReviews,
    distribution,
  };
}

type ReviewWithReviewerName = Review & {
  customer: { name: string };
};

export function toPublicReviewDto(
  review: ReviewWithReviewerName
): PublicReviewDto {
  return {
    id: review.id,
    bookingId: review.bookingId,
    chargerId: review.chargerId,
    chargerTitle: review.chargerTitleSnapshot,
    hostId: review.hostId,
    rating: review.rating,
    comment: review.comment,
    reviewerName: review.customer.name,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}

type ReviewWithBookingMeta = Review & {
  booking: { bookingNumber: string; bookingDate: string };
};

function toMyReviewDto(review: ReviewWithBookingMeta): MyReviewDto {
  return {
    id: review.id,
    bookingId: review.bookingId,
    bookingNumber: review.booking.bookingNumber,
    bookingDate: review.booking.bookingDate,
    chargerId: review.chargerId,
    chargerTitle: review.chargerTitleSnapshot,
    hostId: review.hostId,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}

export async function createReview(
  customerId: string,
  input: CreateReviewInput
): Promise<MyReviewDto> {
  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: {
      review: { select: { id: true } },
    },
  });

  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  if (booking.customerId !== customerId) {
    throw new AppError(
      'You can only review your own bookings',
      403,
      'FORBIDDEN'
    );
  }

  if (booking.status !== BookingStatus.COMPLETED) {
    throw new AppError(
      'Only completed bookings can be reviewed',
      400,
      'BOOKING_NOT_COMPLETED'
    );
  }

  if (booking.review) {
    throw new AppError(
      'A review has already been submitted for this booking',
      409,
      'REVIEW_ALREADY_EXISTS'
    );
  }

  const created = await prisma.review.create({
    data: {
      bookingId: booking.id,
      customerId,
      hostId: booking.hostId,
      chargerId: booking.chargerId,
      chargerTitleSnapshot: booking.chargerTitleSnapshot,
      rating: input.rating,
      comment: input.comment ?? null,
    },
    include: {
      booking: {
        select: { bookingNumber: true, bookingDate: true },
      },
      customer: {
        select: { name: true },
      },
    },
  });

  await notifyReviewReceived({
    bookingId: booking.id,
    chargerId: booking.chargerId,
    hostId: booking.hostId,
    customerId,
    reviewerName: created.customer.name,
    chargerTitle: booking.chargerTitleSnapshot,
    rating: created.rating,
  });

  return toMyReviewDto(created);
}

export async function listPublicChargerReviews(chargerId: string): Promise<{
  chargerId: string;
  summary: RatingSummary;
  reviews: PublicReviewDto[];
}> {
  const charger = await prisma.charger.findUnique({
    where: { id: chargerId },
    select: {
      id: true,
      isModeratedHidden: true,
      hostProfile: {
        select: {
          user: {
            select: { isActive: true, isSuspended: true },
          },
        },
      },
    },
  });

  if (
    !charger ||
    charger.isModeratedHidden ||
    !charger.hostProfile.user.isActive ||
    charger.hostProfile.user.isSuspended
  ) {
    throw new AppError('Charger not found', 404, 'CHARGER_NOT_FOUND');
  }

  const rows = await prisma.review.findMany({
    where: { chargerId, isHidden: false },
    orderBy: { createdAt: 'desc' },
    include: {
      customer: {
        select: { name: true },
      },
    },
  });

  return {
    chargerId,
    summary: computeRatingSummary(rows.map((r) => r.rating)),
    reviews: rows.map(toPublicReviewDto),
  };
}

export async function listPublicHostReviews(hostId: string): Promise<{
  hostId: string;
  hostName: string;
  summary: RatingSummary;
  reviews: PublicReviewDto[];
}> {
  const host = await prisma.user.findUnique({
    where: { id: hostId },
    select: {
      id: true,
      name: true,
      isHostOnboarded: true,
      hostProfile: { select: { fullName: true } },
    },
  });

  if (!host || !host.isHostOnboarded) {
    throw new AppError('Host not found', 404, 'HOST_NOT_FOUND');
  }

  const rows = await prisma.review.findMany({
    where: { hostId, isHidden: false },
    orderBy: { createdAt: 'desc' },
    include: {
      customer: {
        select: { name: true },
      },
    },
  });

  return {
    hostId: host.id,
    hostName: host.hostProfile?.fullName ?? host.name,
    summary: computeRatingSummary(rows.map((r) => r.rating)),
    reviews: rows.map(toPublicReviewDto),
  };
}

export async function listMyReviews(
  customerId: string
): Promise<MyReviewDto[]> {
  const rows = await prisma.review.findMany({
    where: { customerId },
    orderBy: { createdAt: 'desc' },
    include: {
      booking: {
        select: { bookingNumber: true, bookingDate: true },
      },
    },
  });

  return rows.map(toMyReviewDto);
}

async function getOwnedReview(customerId: string, reviewId: string) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
  });

  if (!review) {
    throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
  }

  if (review.customerId !== customerId) {
    throw new AppError(
      'You do not have permission to modify this review',
      403,
      'FORBIDDEN'
    );
  }

  return review;
}

export async function updateOwnReview(
  customerId: string,
  reviewId: string,
  input: UpdateReviewInput
): Promise<MyReviewDto> {
  await getOwnedReview(customerId, reviewId);

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: {
      ...(input.rating !== undefined ? { rating: input.rating } : {}),
      ...(input.comment !== undefined ? { comment: input.comment } : {}),
    },
    include: {
      booking: {
        select: { bookingNumber: true, bookingDate: true },
      },
    },
  });

  return toMyReviewDto(updated);
}

export async function deleteOwnReview(
  customerId: string,
  reviewId: string
): Promise<void> {
  await getOwnedReview(customerId, reviewId);

  await prisma.review.delete({
    where: { id: reviewId },
  });
}
