import type { NotificationItem, NotificationType } from '../types/notification';

export const NOTIFICATIONS_UPDATED_EVENT = 'voltshare:notifications-updated';

export function emitNotificationsUpdated(unreadCount?: number): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ unreadCount?: number }>(NOTIFICATIONS_UPDATED_EVENT, {
      detail: { unreadCount },
    })
  );
}

export function getNotificationTarget(
  notification: NotificationItem
): { path: string; fallbackMessage?: string } {
  if (notification.type === 'REVIEW_RECEIVED') {
    if (notification.relatedChargerId) {
      return { path: `/chargers/${notification.relatedChargerId}#reviews` };
    }
    if (notification.relatedBookingId) {
      return { path: `/bookings/${notification.relatedBookingId}` };
    }
    return {
      path: '',
      fallbackMessage:
        'The charger listing for this review is no longer available.',
    };
  }

  if (notification.relatedBookingId) {
    return { path: `/bookings/${notification.relatedBookingId}` };
  }

  if (notification.relatedChargerId) {
    return { path: `/chargers/${notification.relatedChargerId}` };
  }

  return {
    path: '',
    fallbackMessage: 'The related booking or charger is no longer available.',
  };
}

export function getNotificationTypeLabel(type: NotificationType): string {
  switch (type) {
    case 'BOOKING_REQUEST':
      return 'Booking Request';
    case 'BOOKING_CONFIRMED':
      return 'Confirmed';
    case 'BOOKING_REJECTED':
      return 'Declined';
    case 'BOOKING_CANCELLED':
      return 'Cancelled';
    case 'BOOKING_COMPLETED':
      return 'Completed';
    case 'REVIEW_RECEIVED':
      return 'New Review';
    default:
      return 'Update';
  }
}

export function formatNotificationTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin >= 0 && diffMin < 1) return 'Just now';
  if (diffMin >= 1 && diffMin < 60) return `${diffMin}m ago`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours >= 1 && diffHours < 24) return `${diffHours}h ago`;

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
