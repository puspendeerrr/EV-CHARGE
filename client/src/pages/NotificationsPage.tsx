import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import {
  deleteNotificationRequest,
  fetchNotifications,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
} from '../services/notification.service';
import type {
  NotificationItem,
  NotificationsPagination,
} from '../types/notification';
import {
  emitNotificationsUpdated,
  formatNotificationTime,
  getNotificationTarget,
  getNotificationTypeLabel,
} from '../utils/notificationUtils';

const PAGE_LIMIT = 10;

export function NotificationsPage() {
  const { authorizedRequest } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState<NotificationsPagination>({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
    hasNextPage: false,
  });
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications(authorizedRequest, {
        page,
        limit: PAGE_LIMIT,
        unreadOnly,
      });
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      setPagination(data.pagination);
      emitNotificationsUpdated(data.unreadCount);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load notifications.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest, page, unreadOnly]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  async function handleMarkAsRead(item: NotificationItem) {
    if (item.isRead) return;
    setBusyId(item.id);
    setNotice(null);
    try {
      const updated = await markNotificationReadRequest(
        authorizedRequest,
        item.id
      );
      setNotifications((prev) =>
        unreadOnly
          ? prev.filter((n) => n.id !== item.id)
          : prev.map((n) => (n.id === item.id ? updated : n))
      );
      setUnreadCount((prev) => {
        const next = Math.max(0, prev - 1);
        emitNotificationsUpdated(next);
        return next;
      });
    } catch (err) {
      setNotice(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to mark notification as read.'
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkAllAsRead() {
    setIsMarkingAll(true);
    setNotice(null);
    try {
      await markAllNotificationsReadRequest(authorizedRequest);
      setUnreadCount(0);
      emitNotificationsUpdated(0);
      if (unreadOnly) {
        setNotifications([]);
        setPage(1);
      } else {
        setNotifications((prev) =>
          prev.map((n) => ({
            ...n,
            isRead: true,
            readAt: n.readAt ?? new Date().toISOString(),
          }))
        );
      }
    } catch (err) {
      setNotice(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to mark all notifications as read.'
      );
    } finally {
      setIsMarkingAll(false);
    }
  }

  async function handleDelete(item: NotificationItem) {
    setBusyId(item.id);
    setNotice(null);
    try {
      await deleteNotificationRequest(authorizedRequest, item.id);
      setNotifications((prev) => prev.filter((n) => n.id !== item.id));
      if (!item.isRead) {
        setUnreadCount((prev) => {
          const next = Math.max(0, prev - 1);
          emitNotificationsUpdated(next);
          return next;
        });
      }
      setPagination((prev) => ({
        ...prev,
        total: Math.max(0, prev.total - 1),
      }));
      showToast('Notification deleted.');
    } catch (err) {
      setNotice(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to delete notification.'
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleOpenNotification(item: NotificationItem) {
    setNotice(null);
    if (!item.isRead) {
      try {
        await markNotificationReadRequest(authorizedRequest, item.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => {
          const next = Math.max(0, prev - 1);
          emitNotificationsUpdated(next);
          return next;
        });
      } catch {
        // Proceed to target navigation even if mark-read hits a transient error.
      }
    }

    const target = getNotificationTarget(item);
    if (!target.path) {
      setNotice(
        target.fallbackMessage ?? 'This resource is no longer available.'
      );
      return;
    }

    navigate(target.path);
  }

  function handleFilterChange(nextUnreadOnly: boolean) {
    setUnreadOnly(nextUnreadOnly);
    setPage(1);
    setNotice(null);
  }

  return (
    <PageContainer className="space-y-6">
      <div className="space-y-6">
        <PageHeader
          title="Notifications"
          subtitle="Stay updated on booking requests, status changes, and charger reviews."
          badge={
            unreadCount > 0 ? (
              <Badge variant="success">{unreadCount} unread</Badge>
            ) : null
          }
          actions={
            <>
              <Button
                type="button"
                variant={unreadOnly ? 'outline' : 'primary'}
                size="sm"
                onClick={() => handleFilterChange(false)}
              >
                All
              </Button>
              <Button
                type="button"
                variant={unreadOnly ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleFilterChange(true)}
              >
                Unread
              </Button>
              {unreadCount > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleMarkAllAsRead()}
                  isLoading={isMarkingAll}
                >
                  <CheckCheck className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Mark all as read
                </Button>
              ) : null}
            </>
          }
        />

        {notice ? <Alert variant="info">{notice}</Alert> : null}

        {isLoading ? (
          <div className="space-y-3">
            <p className="sr-only">Loading your notifications...</p>
            <CardListSkeleton count={3} />
          </div>
        ) : error ? (
          <Card className="space-y-4">
            <Alert variant="error">{error}</Alert>
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void loadNotifications()}
              >
                Try Again
              </Button>
            </div>
          </Card>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-5 w-5" aria-hidden="true" />}
            title={
              unreadOnly ? 'No unread notifications' : 'No notifications yet'
            }
            description={
              unreadOnly
                ? 'You are all caught up across your bookings and chargers.'
                : 'Booking updates, host requests, and charger reviews will appear here.'
            }
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => {
              const isBusy = busyId === item.id;
              return (
                <Card
                  key={item.id}
                  className={
                    item.isRead
                      ? 'border-slate-200 bg-white'
                      : 'border-emerald-200 bg-emerald-50/40'
                  }
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <button
                        type="button"
                        onClick={() => void handleOpenNotification(item)}
                        className="block w-full text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {!item.isRead ? (
                            <span
                              aria-label="Unread indicator"
                              className="h-2 w-2 rounded-full bg-emerald-600"
                            />
                          ) : null}
                          <span
                            className={`text-sm font-semibold ${
                              item.isRead ? 'text-slate-700' : 'text-slate-900'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {getNotificationTypeLabel(item.type)}
                          </span>
                          {!item.isRead ? (
                            <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                              Unread
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-1.5 text-sm text-slate-700">
                          {item.message}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatNotificationTime(item.createdAt)}
                        </p>
                      </button>

                      {item.type === 'BOOKING_COMPLETED' &&
                      item.relatedBookingId ? (
                        <div className="pt-1">
                          <Link
                            to={`/reviews?bookingId=${item.relatedBookingId}`}
                            onClick={() => void handleMarkAsRead(item)}
                            className="inline-flex text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                          >
                            Write a Review
                          </Link>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {!item.isRead ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => void handleMarkAsRead(item)}
                        >
                          <Check className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                          Mark as read
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isBusy}
                        aria-label={`Delete notification: ${item.title}`}
                        onClick={() => void handleDelete(item)}
                        className="text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only sm:not-sr-only sm:ml-1">
                          Delete
                        </span>
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {!isLoading && !error && pagination.totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-500">
              Page {pagination.page} of {pagination.totalPages} (
              {pagination.total} total)
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </PageContainer>
  );
}
