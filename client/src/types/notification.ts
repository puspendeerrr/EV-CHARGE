export type NotificationType =
  | 'BOOKING_REQUEST'
  | 'BOOKING_CONFIRMED'
  | 'BOOKING_REJECTED'
  | 'BOOKING_CANCELLED'
  | 'BOOKING_COMPLETED'
  | 'REVIEW_RECEIVED';

export interface NotificationItem {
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
  readAt: string | null;
  createdAt: string;
}

export interface NotificationsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface NotificationsListData {
  notifications: NotificationItem[];
  unreadCount: number;
  pagination: NotificationsPagination;
}
