import type { AuthorizedFetcher } from './dashboard.service';
import type {
  NotificationItem,
  NotificationsListData,
} from '../types/notification';

interface NotificationsListResponse {
  success: true;
  data: NotificationsListData;
}

interface UnreadCountResponse {
  success: true;
  data: {
    unreadCount: number;
  };
}

interface SingleNotificationResponse {
  success: true;
  data: {
    notification: NotificationItem;
  };
}

interface MarkAllReadResponse {
  success: true;
  data: {
    updatedCount: number;
    unreadCount: number;
  };
}

export async function fetchNotifications(
  authorizedRequest: AuthorizedFetcher,
  params?: { page?: number; limit?: number; unreadOnly?: boolean }
): Promise<NotificationsListData> {
  const search = new URLSearchParams();
  if (params?.page) search.set('page', String(params.page));
  if (params?.limit) search.set('limit', String(params.limit));
  if (params?.unreadOnly) search.set('unreadOnly', 'true');
  const qs = search.toString();

  const res = await authorizedRequest<NotificationsListResponse>(
    `/notifications${qs ? `?${qs}` : ''}`,
    { method: 'GET' }
  );
  return res.data;
}

export async function fetchUnreadNotificationCount(
  authorizedRequest: AuthorizedFetcher
): Promise<number> {
  const res = await authorizedRequest<UnreadCountResponse>(
    '/notifications/unread-count',
    { method: 'GET' }
  );
  return res.data.unreadCount;
}

export async function markNotificationReadRequest(
  authorizedRequest: AuthorizedFetcher,
  notificationId: string
): Promise<NotificationItem> {
  const res = await authorizedRequest<SingleNotificationResponse>(
    `/notifications/${notificationId}/read`,
    { method: 'PATCH' }
  );
  return res.data.notification;
}

export async function markAllNotificationsReadRequest(
  authorizedRequest: AuthorizedFetcher
): Promise<{ updatedCount: number; unreadCount: number }> {
  const res = await authorizedRequest<MarkAllReadResponse>(
    '/notifications/read-all',
    { method: 'PATCH' }
  );
  return res.data;
}

export async function deleteNotificationRequest(
  authorizedRequest: AuthorizedFetcher,
  notificationId: string
): Promise<void> {
  await authorizedRequest<{ success: true; message: string }>(
    `/notifications/${notificationId}`,
    { method: 'DELETE' }
  );
}
