import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError } from '../../services/api';
import {
  fetchNotifications,
  fetchUnreadNotificationCount,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
} from '../../services/notification.service';
import type { NotificationItem } from '../../types/notification';
import {
  emitNotificationsUpdated,
  formatNotificationTime,
  getNotificationTarget,
  getNotificationTypeLabel,
  NOTIFICATIONS_UPDATED_EVENT,
} from '../../utils/notificationUtils';

export function NotificationBell() {
  const { isAuthenticated, authorizedRequest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const loadUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const count = await fetchUnreadNotificationCount(authorizedRequest);
      setUnreadCount(count);
    } catch {
      // Fail silently on background badge refresh so navbar remains unaffected.
    }
  }, [authorizedRequest, isAuthenticated]);

  const loadLatestNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingList(true);
    setListError(null);
    try {
      const data = await fetchNotifications(authorizedRequest, {
        page: 1,
        limit: 5,
      });
      setItems(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setListError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load notifications.'
      );
    } finally {
      setIsLoadingList(false);
    }
  }, [authorizedRequest, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      setItems([]);
      setIsOpen(false);
      return;
    }
    void loadUnreadCount();
  }, [isAuthenticated, location.pathname, loadUnreadCount]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const intervalId = window.setInterval(() => {
      void loadUnreadCount();
    }, 30000);

    function handleSyncEvent(event: Event) {
      const custom = event as CustomEvent<{ unreadCount?: number }>;
      if (typeof custom.detail?.unreadCount === 'number') {
        setUnreadCount(custom.detail.unreadCount);
      } else {
        void loadUnreadCount();
      }
      if (isOpen) {
        void loadLatestNotifications();
      }
    }

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSyncEvent);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSyncEvent);
    };
  }, [isAuthenticated, isOpen, loadLatestNotifications, loadUnreadCount]);

  useEffect(() => {
    if (!isOpen) return;

    function handleDocumentMouseDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleDocumentMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleDocumentMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function handleToggleDropdown() {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    setFallbackNotice(null);
    if (nextOpen) {
      void loadLatestNotifications();
    }
  }

  async function markSingleReadLocally(item: NotificationItem) {
    if (item.isRead) return;
    try {
      await markNotificationReadRequest(authorizedRequest, item.id);
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => {
        const next = Math.max(0, prev - 1);
        emitNotificationsUpdated(next);
        return next;
      });
    } catch {
      // Allow navigation even if mark-read fails transiently.
    }
  }

  async function handleNotificationClick(item: NotificationItem) {
    await markSingleReadLocally(item);
    const target = getNotificationTarget(item);
    if (!target.path) {
      setFallbackNotice(
        target.fallbackMessage ?? 'This item is no longer available.'
      );
      return;
    }
    setIsOpen(false);
    navigate(target.path);
  }

  async function handleReviewLinkClick(
    event: React.MouseEvent,
    item: NotificationItem
  ) {
    event.stopPropagation();
    await markSingleReadLocally(item);
    setIsOpen(false);
  }

  async function handleMarkAllRead() {
    setIsMarkingAll(true);
    setListError(null);
    try {
      await markAllNotificationsReadRequest(authorizedRequest);
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      emitNotificationsUpdated(0);
    } catch (err) {
      setListError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to mark notifications as read.'
      );
    } finally {
      setIsMarkingAll(false);
    }
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggleDropdown}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : 'Notifications'
        }
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            data-testid="notification-unread-badge"
            className="absolute -right-1.5 -top-1.5 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-emerald-700 px-1 py-0.5 text-[10px] font-semibold leading-none text-white"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Notifications
              </h2>
              <p className="text-xs text-slate-500">
                {unreadCount > 0
                  ? `${unreadCount} unread`
                  : 'All caught up'}
              </p>
            </div>

            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={isMarkingAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {isMarkingAll ? 'Marking...' : 'Mark all read'}
              </button>
            ) : null}
          </div>

          {fallbackNotice ? (
            <div className="border-b border-amber-100 bg-amber-50 px-4 py-2 text-xs text-amber-800">
              {fallbackNotice}
            </div>
          ) : null}

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {isLoadingList ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                Loading notifications...
              </div>
            ) : listError ? (
              <div className="space-y-2 px-4 py-6 text-center">
                <p className="text-xs text-red-700">{listError}</p>
                <button
                  type="button"
                  onClick={loadLatestNotifications}
                  className="text-xs font-medium text-emerald-700 hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                No notifications yet.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className={`px-4 py-3 transition-colors ${
                    item.isRead
                      ? 'bg-white hover:bg-slate-50'
                      : 'bg-emerald-50/50 hover:bg-emerald-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void handleNotificationClick(item)}
                    className="block w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {!item.isRead ? (
                          <span
                            aria-label="Unread"
                            className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                          />
                        ) : null}
                        <span
                          className={`text-xs font-semibold ${
                            item.isRead ? 'text-slate-700' : 'text-slate-900'
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-500">
                        {formatNotificationTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.message}
                    </p>
                    <span className="mt-1.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {getNotificationTypeLabel(item.type)}
                    </span>
                  </button>

                  {item.type === 'BOOKING_COMPLETED' &&
                  item.relatedBookingId ? (
                    <div className="mt-2">
                      <Link
                        to={`/reviews?bookingId=${item.relatedBookingId}`}
                        onClick={(e) => void handleReviewLinkClick(e, item)}
                        className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                      >
                        Write a Review
                      </Link>
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-2.5 text-center">
            <Link
              to="/notifications"
              onClick={() => setIsOpen(false)}
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              View All
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
