import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { AccountPage } from './AccountPage';
import { CustomerDashboardPage } from './CustomerDashboardPage';
import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';

const sampleUser = {
  id: 'user-1',
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  phone: '+919876543210',
  role: 'USER' as const,
  isHostOnboarded: false,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

function renderWithRouter(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <div>Admin Panel</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 01 — Authentication UI & Guards', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users from /account to /login', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
          success: false,
          error: { code: 'REFRESH_TOKEN_MISSING', message: 'Missing' },
        }),
      })
    );

    renderWithRouter('/account');
    expect(
      await screen.findByRole('heading', { name: /sign in to voltshare/i })
    ).toBeInTheDocument();
  });

  it('validates login form and signs in without storing tokens in localStorage', async () => {
    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve({
          ok: false,
          status: 401,
          json: async () => ({
            success: false,
            error: { code: 'REFRESH_TOKEN_MISSING', message: 'Missing' },
          }),
        });
      }
      if (url.endsWith('/auth/login')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: { accessToken: 'mem-jwt-token', user: sampleUser },
          }),
        });
      }
      if (url.endsWith('/dashboard/customer')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: {
              user: sampleUser,
              hostProfile: null,
              summary: { upcomingBookingsCount: 0, savedChargersCount: 0 },
              bookings: [],
              savedChargers: [],
            },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithRouter('/login');

    const submitBtn = await screen.findByRole('button', { name: /^sign in$/i });
    fireEvent.click(submitBtn);
    expect(
      await screen.findByText(/please enter a valid email address/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'ChargeUser123' },
    });
    fireEvent.click(submitBtn);

    expect(
      await screen.findByRole('heading', { name: /welcome, aarav sharma/i })
    ).toBeInTheDocument();
    expect(localStorage.length).toBe(0);
  });

  it('validates Indian phone on register and creates account', async () => {
    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve({
          ok: false,
          status: 401,
          json: async () => ({
            success: false,
            error: { code: 'REFRESH_TOKEN_MISSING', message: 'Missing' },
          }),
        });
      }
      if (url.endsWith('/auth/register')) {
        return Promise.resolve({
          ok: true,
          status: 201,
          json: async () => ({
            success: true,
            data: { accessToken: 'mem-jwt-token', user: sampleUser },
          }),
        });
      }
      if (url.endsWith('/dashboard/customer')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: {
              user: sampleUser,
              hostProfile: null,
              summary: { upcomingBookingsCount: 0, savedChargersCount: 0 },
              bookings: [],
              savedChargers: [],
            },
          }),
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithRouter('/register');

    fireEvent.change(await screen.findByLabelText(/full name/i), {
      target: { value: 'Aarav Sharma' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/mobile number/i), {
      target: { value: '1234' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'ChargeUser123' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'ChargeUser123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(
      await screen.findByText(/enter a valid 10-digit indian mobile number/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/mobile number/i), {
      target: { value: '+91 9876543210' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByRole('heading', { name: /welcome, aarav sharma/i })
    ).toBeInTheDocument();
  });

  it('blocks USER from ADMIN-only protected route and supports logout', async () => {
    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: { accessToken: 'mem-jwt-token', user: sampleUser },
          }),
        });
      }
      if (url.endsWith('/auth/logout')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, message: 'Logged out' }),
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithRouter('/admin');
    expect(await screen.findByText('Access Restricted')).toBeInTheDocument();

    vi.stubGlobal('fetch', fetchMock);
    renderWithRouter('/account');
    const signOutBtn = await screen.findByRole('button', { name: /sign out/i });
    fireEvent.click(signOutBtn);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /sign in to voltshare/i })
      ).toBeInTheDocument();
    });
  });
});
