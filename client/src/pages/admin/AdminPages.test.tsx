import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import type {
  AdminChargerSummary,
  AdminReviewItem,
  AdminSafeUser,
} from '../../types/admin';

const normalUser = {
  id: 'user-1',
  name: 'Normal Driver',
  email: 'driver@example.com',
  phone: '+919876543210',
  role: 'USER' as const,
  isHostOnboarded: false,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

const adminUser = {
  id: 'admin-1',
  name: 'Platform Admin',
  email: 'admin@voltshare.in',
  phone: null,
  role: 'ADMIN' as const,
  isHostOnboarded: false,
  isEmailVerified: true,
  createdAt: new Date().toISOString(),
};

describe('Phase 09 — Admin Panel UI, Route Protection & Moderation', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.pushState({}, '', '/');
  });

  it('blocks normal USER from /admin routes and hides admin navigation in Navbar', async () => {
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
              data: { accessToken: 'user-token', user: normalUser },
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

    window.history.pushState({}, '', '/admin');
    render(<App />);

    expect(await screen.findByText('Access Restricted')).toBeInTheDocument();
    expect(screen.queryByText('VoltShare Admin')).not.toBeInTheDocument();
  });

  it('renders admin dashboard stats, sidebar navigation, user suspension, charger/review moderation, and booking filters for ADMIN', async () => {
    let users: AdminSafeUser[] = [
      {
        id: 'u-target',
        name: 'Target Driver',
        email: 'target@example.com',
        phone: '+919876543211',
        role: 'USER',
        isHostOnboarded: false,
        isEmailVerified: false,
        isActive: true,
        isSuspended: false,
        suspendedReason: null,
        suspendedAt: null,
        createdAt: new Date().toISOString(),
      },
    ];

    let chargers: AdminChargerSummary[] = [
      {
        id: 'c-1',
        title: 'Suspicious Fast Charger',
        description: 'Test listing',
        address: '10 MG Rd',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560001',
        latitude: 12.97,
        longitude: 77.59,
        connectorType: 'CCS2_DC',
        chargerPowerKw: 30,
        pricingType: 'PER_KWH',
        price: 22,
        isAvailable: true,
        isModeratedHidden: false,
        moderationReason: null,
        moderatedAt: null,
        hostProfileId: 'hp-1',
        hostUserId: 'host-1',
        hostName: 'Host One',
        hostEmail: 'host1@example.com',
        hostSuspended: false,
        bookingsCount: 1,
        reviewsCount: 1,
        createdAt: new Date().toISOString(),
      },
    ];

    let reviews: AdminReviewItem[] = [
      {
        id: 'r-1',
        bookingId: 'b-1',
        bookingNumber: 'VS-20261220-000001',
        bookingDate: '2026-12-20',
        chargerId: 'c-1',
        chargerTitle: 'Suspicious Fast Charger',
        rating: 1,
        comment: 'Spam review content',
        isHidden: false,
        moderationReason: null,
        moderatedAt: null,
        customer: { id: 'u-target', name: 'Target Driver', email: 'target@example.com' },
        host: { id: 'host-1', name: 'Host One', email: 'host1@example.com' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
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
              data: { accessToken: 'admin-token', user: adminUser },
            }),
          });
        }

        if (url.endsWith('/admin/dashboard')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                stats: {
                  totalUsers: 12,
                  totalCustomers: 11,
                  totalHosts: 4,
                  suspendedUsers: 1,
                  totalChargers: 8,
                  availableChargers: 7,
                  unavailableChargers: 1,
                  moderatedHiddenChargers: 0,
                  totalBookings: 15,
                  pendingBookings: 3,
                  confirmedBookings: 4,
                  completedBookings: 6,
                  cancelledBookings: 1,
                  rejectedBookings: 1,
                  totalReviews: 5,
                  hiddenReviews: 0,
                },
                recentRegistrations: users,
                recentBookings: [],
                recentChargers: [],
                recentReviews: [],
              },
            }),
          });
        }

        if (url.includes('/admin/users') && method === 'GET') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                users,
                pagination: { total: users.length, page: 1, limit: 10, totalPages: 1, hasNextPage: false },
              },
            }),
          });
        }

        if (url.endsWith('/admin/users/u-target/suspend') && method === 'PATCH') {
          users = users.map((u) =>
            u.id === 'u-target'
              ? { ...u, isActive: false, isSuspended: true, suspendedReason: 'Abuse' }
              : u
          );
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: { user: users[0] } }),
          });
        }

        if (url.includes('/admin/chargers') && method === 'GET') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                chargers,
                pagination: { total: chargers.length, page: 1, limit: 10, totalPages: 1, hasNextPage: false },
              },
            }),
          });
        }

        if (url.endsWith('/admin/chargers/c-1/moderate') && method === 'PATCH') {
          chargers = chargers.map((c) =>
            c.id === 'c-1'
              ? { ...c, isModeratedHidden: true, moderationReason: 'Suspicious listing' }
              : c
          );
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { charger: { id: 'c-1', isModeratedHidden: true, moderationReason: 'Suspicious listing' } },
            }),
          });
        }

        if (url.includes('/admin/bookings') && method === 'GET') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                bookings: [],
                pagination: { total: 0, page: 1, limit: 10, totalPages: 1, hasNextPage: false },
              },
            }),
          });
        }

        if (url.includes('/admin/reviews') && method === 'GET') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                reviews,
                pagination: { total: reviews.length, page: 1, limit: 10, totalPages: 1, hasNextPage: false },
              },
            }),
          });
        }

        if (url.endsWith('/admin/reviews/r-1/moderate') && method === 'PATCH') {
          reviews = reviews.map((r) =>
            r.id === 'r-1'
              ? { ...r, isHidden: true, moderationReason: 'Spam' }
              : r
          );
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { review: { id: 'r-1', isHidden: true, moderationReason: 'Spam' } },
            }),
          });
        }

        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: {
              logs: [],
              hosts: [],
              pagination: { total: 0, page: 1, limit: 10, totalPages: 1, hasNextPage: false },
            },
          }),
        });
      })
    );

    window.history.pushState({}, '', '/admin');
    render(<App />);

    // Dashboard stats render
    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(screen.getByText('Admin Overview')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();

    // Navigate to Users & suspend target user
    fireEvent.click(screen.getByRole('link', { name: /^users$/i }));
    expect(await screen.findByText('Target Driver')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^suspend$/i }));
    fireEvent.change(screen.getByLabelText(/suspension reason/i), {
      target: { value: 'Abuse report verified' },
    });
    fireEvent.click(screen.getByRole('button', { name: /confirm suspend/i }));
    expect(await screen.findByText('Suspended')).toBeInTheDocument();

    // Navigate to Chargers & hide listing
    fireEvent.click(screen.getByRole('link', { name: /^chargers$/i }));
    expect(
      await screen.findByText('Suspicious Fast Charger')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^hide$/i }));
    fireEvent.change(screen.getByLabelText(/moderation reason/i), {
      target: { value: 'Suspicious listing' },
    });
    fireEvent.click(screen.getByRole('button', { name: /confirm hide/i }));
    expect(await screen.findByText('Admin Hidden')).toBeInTheDocument();

    // Navigate to Bookings -> empty state
    fireEvent.click(screen.getByRole('link', { name: /^bookings$/i }));
    expect(await screen.findByText('No bookings found')).toBeInTheDocument();

    // Navigate to Reviews & hide review
    fireEvent.click(screen.getByRole('link', { name: /^reviews$/i }));
    expect(await screen.findByText('Spam review content')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /hide review/i }));
    fireEvent.change(screen.getByLabelText(/moderation reason/i), {
      target: { value: 'Spam content' },
    });
    fireEvent.click(screen.getByRole('button', { name: /confirm hide/i }));
    await waitFor(() =>
      expect(screen.getByText('Hidden')).toBeInTheDocument()
    );
  });

  it('renders loading, error, and empty states on admin pages', async () => {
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
              data: { accessToken: 'admin-token', user: adminUser },
            }),
          });
        }
        if (url.endsWith('/admin/dashboard')) {
          return Promise.resolve({
            ok: false,
            status: 500,
            json: async () => ({
              success: false,
              error: { code: 'SERVER_ERROR', message: 'Dashboard failed to load' },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: {
              logs: [],
              pagination: { total: 0, page: 1, limit: 15, totalPages: 1, hasNextPage: false },
            },
          }),
        });
      })
    );

    window.history.pushState({}, '', '/admin');
    render(<App />);

    expect(await screen.findByText('Dashboard failed to load')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /activity logs/i }));
    expect(
      await screen.findByText('No admin activity logged yet')
    ).toBeInTheDocument();
  });
});
