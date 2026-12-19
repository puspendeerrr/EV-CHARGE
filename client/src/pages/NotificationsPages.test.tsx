import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from '../components/layout/Navbar';
import { AuthProvider } from '../context/AuthContext';
import { NotificationsPage } from './NotificationsPage';
import type { NotificationItem } from '../types/notification';

const testUser = {
  id: 'user-notif-1',
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  phone: '+919876543210',
  role: 'USER' as const,
  isHostOnboarded: true,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

function makeNotification(
  overrides: Partial<NotificationItem>
): NotificationItem {
  return {
    id: 'notif-1',
    recipientId: testUser.id,
    actorId: 'actor-1',
    actorName: 'Priya Nair',
    type: 'BOOKING_CONFIRMED',
    title: 'Booking confirmed',
    message: 'Your booking VS-20261220-123456 has been confirmed.',
    relatedBookingId: 'booking-111',
    relatedChargerId: 'charger-111',
    isRead: false,
    readAt: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('Phase 08 — NotificationBell & NotificationsPage UI', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('displays unread badge, opens/closes dropdown, marks as read, and navigates on click', async () => {
    let items: NotificationItem[] = [
      makeNotification({
        id: 'n-booking',
        type: 'BOOKING_CONFIRMED',
        title: 'Booking confirmed',
        relatedBookingId: 'booking-99',
        isRead: false,
      }),
      makeNotification({
        id: 'n-review',
        type: 'REVIEW_RECEIVED',
        title: 'New review received',
        message: 'Customer left a 5-star review.',
        relatedBookingId: 'booking-55',
        relatedChargerId: 'charger-77',
        isRead: false,
      }),
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.endsWith('/auth/refresh')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { accessToken: 'mem-token', user: testUser },
            }),
          });
        }

        if (url.endsWith('/notifications/unread-count')) {
          const unreadCount = items.filter((n) => !n.isRead).length;
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: { unreadCount } }),
          });
        }

        if (url.includes('/notifications?') || url.endsWith('/notifications')) {
          const unreadCount = items.filter((n) => !n.isRead).length;
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                notifications: items,
                unreadCount,
                pagination: {
                  total: items.length,
                  page: 1,
                  limit: 5,
                  totalPages: 1,
                  hasNextPage: false,
                },
              },
            }),
          });
        }

        if (url.match(/\/notifications\/[^/]+\/read$/) && method === 'PATCH') {
          const id = url.split('/').slice(-2, -1)[0];
          items = items.map((n) =>
            n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
          );
          const updated = items.find((n) => n.id === id);
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { notification: updated },
            }),
          });
        }

        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: {} }),
        });
      })
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<div>Home View</div>} />
            <Route path="/bookings/:id" element={<div>Booking Details Destination</div>} />
            <Route path="/chargers/:id" element={<div>Charger Details Destination</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    const badge = await screen.findByTestId('notification-unread-badge');
    expect(badge).toHaveTextContent('2');

    // Open dropdown
    const bellBtn = screen.getByRole('button', { name: /notifications/i });
    fireEvent.click(bellBtn);

    expect(
      await screen.findByRole('dialog', { name: /recent notifications/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Booking confirmed')).toBeInTheDocument();
    expect(screen.getByText('New review received')).toBeInTheDocument();

    // Close via Escape, then reopen
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: /recent notifications/i })
      ).not.toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole('button', { name: /notifications/i }));
    const reviewItemBtn = await screen.findByText('New review received');
    fireEvent.click(reviewItemBtn);

    // Marks read and navigates to charger details
    expect(
      await screen.findByText('Charger Details Destination')
    ).toBeInTheDocument();
    expect(screen.getByTestId('notification-unread-badge')).toHaveTextContent(
      '1'
    );
  });

  it('supports mark as read, mark all as read, delete, and deleted-resource fallback on NotificationsPage', async () => {
    let items: NotificationItem[] = [
      makeNotification({
        id: 'n-1',
        type: 'BOOKING_COMPLETED',
        title: 'Charging session completed',
        message: 'Your session is complete. Write a review.',
        relatedBookingId: 'booking-200',
        isRead: false,
      }),
      makeNotification({
        id: 'n-deleted',
        type: 'BOOKING_CONFIRMED',
        title: 'Old booking confirmed',
        message: 'Archived record.',
        relatedBookingId: null,
        relatedChargerId: null,
        isRead: false,
      }),
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.endsWith('/auth/refresh')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { accessToken: 'mem-token', user: testUser },
            }),
          });
        }

        if (url.includes('/notifications?') || url.endsWith('/notifications')) {
          const unreadCount = items.filter((n) => !n.isRead).length;
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                notifications: items,
                unreadCount,
                pagination: {
                  total: items.length,
                  page: 1,
                  limit: 10,
                  totalPages: 1,
                  hasNextPage: false,
                },
              },
            }),
          });
        }

        if (url.endsWith('/notifications/read-all') && method === 'PATCH') {
          items = items.map((n) => ({
            ...n,
            isRead: true,
            readAt: new Date().toISOString(),
          }));
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { updatedCount: items.length, unreadCount: 0 },
            }),
          });
        }

        if (url.match(/\/notifications\/[^/]+\/read$/) && method === 'PATCH') {
          const id = url.split('/').slice(-2, -1)[0];
          items = items.map((n) =>
            n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
          );
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { notification: items.find((n) => n.id === id) },
            }),
          });
        }

        if (url.match(/\/notifications\/[^/]+$/) && method === 'DELETE') {
          const id = url.split('/').pop();
          items = items.filter((n) => n.id !== id);
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, message: 'Notification deleted' }),
          });
        }

        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: {} }),
        });
      })
    );

    render(
      <MemoryRouter initialEntries={['/notifications']}>
        <AuthProvider>
          <Routes>
            <Route path="/notifications" element={<NotificationsPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      await screen.findByText('Charging session completed')
    ).toBeInTheDocument();
    expect(screen.getByText('Write a Review')).toBeInTheDocument();

    // Clicking notification with missing booking/charger shows graceful fallback
    fireEvent.click(screen.getByText('Old booking confirmed'));
    expect(
      await screen.findByText(/no longer available/i)
    ).toBeInTheDocument();

    // Mark all as read clears unread count badge
    const markAllBtn = screen.getByRole('button', { name: /mark all as read/i });
    fireEvent.click(markAllBtn);
    await waitFor(() =>
      expect(screen.queryByText(/\d+\s+unread/i)).not.toBeInTheDocument()
    );

    // Delete first notification
    const deleteBtns = screen.getAllByRole('button', {
      name: /delete notification/i,
    });
    fireEvent.click(deleteBtns[0]);
    await waitFor(() =>
      expect(
        screen.queryByText('Charging session completed')
      ).not.toBeInTheDocument()
    );
  });

  it('renders loading, error, and empty states on NotificationsPage', async () => {
    let shouldFail = true;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/refresh')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { accessToken: 'mem-token', user: testUser },
            }),
          });
        }
        if (url.includes('/notifications') && shouldFail) {
          return Promise.resolve({
            ok: false,
            status: 500,
            json: async () => ({
              success: false,
              error: { code: 'SERVER_ERROR', message: 'Notifications unavailable' },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: {
              notifications: [],
              unreadCount: 0,
              pagination: {
                total: 0,
                page: 1,
                limit: 10,
                totalPages: 1,
                hasNextPage: false,
              },
            },
          }),
        });
      })
    );

    render(
      <MemoryRouter initialEntries={['/notifications']}>
        <AuthProvider>
          <NotificationsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/loading your notifications/i)).toBeInTheDocument();
    expect(
      await screen.findByText('Notifications unavailable')
    ).toBeInTheDocument();

    shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(
      await screen.findByText('No notifications yet')
    ).toBeInTheDocument();
  });
});
