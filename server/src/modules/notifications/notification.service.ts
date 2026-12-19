import { NotificationType, type Notification } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import type { ListNotificationsQuery } from './notification.schema';

export interface SafeNotificationDto {
  id: string;
  recipientId: string;
  actorId: string | null;
  actorName: string | null;
  type: NotificationType;
  title: string;
  message: string;
  relatedBookingId: string | null;
  relatedChargerId: string | null;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
}

export interface CreateNotificationInput {
  recipientId: string;
  actorId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  relatedBookingId?: string | null;
  relatedChargerId?: string | null;
}

type NotificationWithActor = Notification & {
  actor: { name: string } | null;
};

function toSafeNotificationDto(
  notification: NotificationWithActor
): SafeNotificationDto {
  return {
    id: notification.id,
    recipientId: notification.recipientId,
    actorId: notification.actorId,
    actorName: notification.actor?.name ?? null,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    relatedBookingId: notification.relatedBookingId,
    relatedChargerId: notification.relatedChargerId,
    isRead: notification.isRead,
    readAt: notification.readAt,
    createdAt: notification.createdAt,
  };
}

/**
 * Persists an in-app notification after a business action succeeds.
 * Deduplicates by (recipientId, type, relatedBookingId) and isolates failures
 * so a notification error never reverses a committed booking or review.
 */
export async function createNotificationSafely(
  input: CreateNotificationInput
): Promise<SafeNotificationDto | null> {
  try {
    if (input.relatedBookingId) {
      const existing = await prisma.notification.findFirst({
        where: {
          recipientId: input.recipientId,
          type: input.type,
          relatedBookingId: input.relatedBookingId,
        },
        include: {
          actor: { select: { name: true } },
        },
      });
      if (existing) {
        return toSafeNotificationDto(existing);
      }
    }

    const created = await prisma.notification.create({
      data: {
        recipientId: input.recipientId,
        actorId: input.actorId ?? null,
        type: input.type,
        title: input.title,
        message: input.message,
        relatedBookingId: input.relatedBookingId ?? null,
        relatedChargerId: input.relatedChargerId ?? null,
      },
      include: {
        actor: { select: { name: true } },
      },
    });

    return toSafeNotificationDto(created);
  } catch (error) {
    console.error('[Notification] Failed to create notification:', error);
    return null;
  }
}

export async function notifyBookingCreated(params: {
  bookingId: string;
  chargerId: string | null;
  hostId: string;
  customerId: string;
  customerName: string;
  chargerTitle: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
}): Promise<SafeNotificationDto | null> {
  return createNotificationSafely({
    recipientId: params.hostId,
    actorId: params.customerId,
    type: NotificationType.BOOKING_REQUEST,
    title: 'New booking request',
    message: `${params.customerName} requested ${params.chargerTitle} on ${params.bookingDate} (${params.startTime}–${params.endTime}).`,
    relatedBookingId: params.bookingId,
    relatedChargerId: params.chargerId,
  });
}

export async function notifyBookingConfirmed(params: {
  bookingId: string;
  bookingNumber: string;
  chargerId: string | null;
  customerId: string;
  hostId: string;
  chargerTitle: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
}): Promise<SafeNotificationDto | null> {
  return createNotificationSafely({
    recipientId: params.customerId,
    actorId: params.hostId,
    type: NotificationType.BOOKING_CONFIRMED,
    title: 'Booking confirmed',
    message: `Your booking ${params.bookingNumber} for ${params.chargerTitle} on ${params.bookingDate} (${params.startTime}–${params.endTime}) has been confirmed.`,
    relatedBookingId: params.bookingId,
    relatedChargerId: params.chargerId,
  });
}

export async function notifyBookingRejected(params: {
  bookingId: string;
  bookingNumber: string;
  chargerId: string | null;
  customerId: string;
  hostId: string;
  chargerTitle: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
}): Promise<SafeNotificationDto | null> {
  return createNotificationSafely({
    recipientId: params.customerId,
    actorId: params.hostId,
    type: NotificationType.BOOKING_REJECTED,
    title: 'Booking request declined',
    message: `Your booking ${params.bookingNumber} for ${params.chargerTitle} on ${params.bookingDate} (${params.startTime}–${params.endTime}) was declined by the host.`,
    relatedBookingId: params.bookingId,
    relatedChargerId: params.chargerId,
  });
}

export async function notifyBookingCancelled(params: {
  bookingId: string;
  bookingNumber: string;
  chargerId: string | null;
  customerId: string;
  customerName: string;
  hostId: string;
  cancelledBy: 'CUSTOMER' | 'HOST';
  chargerTitle: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
}): Promise<SafeNotificationDto | null> {
  const isCustomer = params.cancelledBy === 'CUSTOMER';
  return createNotificationSafely({
    recipientId: isCustomer ? params.hostId : params.customerId,
    actorId: isCustomer ? params.customerId : params.hostId,
    type: NotificationType.BOOKING_CANCELLED,
    title: isCustomer
      ? 'Booking cancelled by customer'
      : 'Booking cancelled by host',
    message: isCustomer
      ? `${params.customerName} cancelled booking ${params.bookingNumber} for ${params.chargerTitle} on ${params.bookingDate} (${params.startTime}–${params.endTime}).`
      : `The host cancelled booking ${params.bookingNumber} for ${params.chargerTitle} on ${params.bookingDate} (${params.startTime}–${params.endTime}).`,
    relatedBookingId: params.bookingId,
    relatedChargerId: params.chargerId,
  });
}

export async function notifyBookingCompleted(params: {
  bookingId: string;
  bookingNumber: string;
  chargerId: string | null;
  customerId: string;
  hostId: string;
  chargerTitle: string;
}): Promise<SafeNotificationDto | null> {
  return createNotificationSafely({
    recipientId: params.customerId,
    actorId: params.hostId,
    type: NotificationType.BOOKING_COMPLETED,
    title: 'Charging session completed',
    message: `Your booking ${params.bookingNumber} for ${params.chargerTitle} is completed. Write a review to share your experience.`,
    relatedBookingId: params.bookingId,
    relatedChargerId: params.chargerId,
  });
}

export async function notifyReviewReceived(params: {
  bookingId: string;
  chargerId: string | null;
  hostId: string;
  customerId: string;
  reviewerName: string;
  chargerTitle: string;
  rating: number;
}): Promise<SafeNotificationDto | null> {
  return createNotificationSafely({
    recipientId: params.hostId,
    actorId: params.customerId,
    type: NotificationType.REVIEW_RECEIVED,
    title: 'New review received',
    message: `${params.reviewerName} left a ${params.rating}-star review for ${params.chargerTitle}.`,
    relatedBookingId: params.bookingId,
    relatedChargerId: params.chargerId,
  });
}

export async function listUserNotifications(
  userId: string,
  query: ListNotificationsQuery
): Promise<{
  notifications: SafeNotificationDto[];
  unreadCount: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
  };
}> {
  const where = {
    recipientId: userId,
    ...(query.unreadOnly ? { isRead: false } : {}),
  };

  const skip = (query.page - 1) * query.limit;

  const [rows, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      skip,
      take: query.limit,
      include: {
        actor: { select: { name: true } },
      },
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({
      where: { recipientId: userId, isRead: false },
    }),
  ]);

  const totalPages = total === 0 ? 1 : Math.ceil(total / query.limit);

  return {
    notifications: rows.map(toSafeNotificationDto),
    unreadCount,
    pagination: {
      total,
      page: query.page,
      limit: query.limit,
      totalPages,
      hasNextPage: query.page < totalPages,
    },
  };
}

export async function getUnreadNotificationCount(
  userId: string
): Promise<number> {
  return prisma.notification.count({
    where: {
      recipientId: userId,
      isRead: false,
    },
  });
}

export async function markNotificationAsRead(
  userId: string,
  notificationId: string
): Promise<SafeNotificationDto> {
  const existing = await prisma.notification.findUnique({
    where: { id: notificationId },
    include: {
      actor: { select: { name: true } },
    },
  });

  if (!existing) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }

  if (existing.recipientId !== userId) {
    throw new AppError(
      'You do not have permission to access this notification',
      403,
      'FORBIDDEN'
    );
  }

  if (existing.isRead) {
    return toSafeNotificationDto(existing);
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: {
      isRead: true,
      readAt: new Date(),
    },
    include: {
      actor: { select: { name: true } },
    },
  });

  return toSafeNotificationDto(updated);
}

export async function markAllNotificationsAsRead(
  userId: string
): Promise<{ updatedCount: number; unreadCount: number }> {
  const result = await prisma.notification.updateMany({
    where: {
      recipientId: userId,
      isRead: false,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  return {
    updatedCount: result.count,
    unreadCount: 0,
  };
}

export async function deleteOwnNotification(
  userId: string,
  notificationId: string
): Promise<void> {
  const existing = await prisma.notification.findUnique({
    where: { id: notificationId },
    select: { id: true, recipientId: true },
  });

  if (!existing) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }

  if (existing.recipientId !== userId) {
    throw new AppError(
      'You do not have permission to delete this notification',
      403,
      'FORBIDDEN'
    );
  }

  await prisma.notification.delete({
    where: { id: notificationId },
  });
}
