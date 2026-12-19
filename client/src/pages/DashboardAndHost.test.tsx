import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { CustomerDashboardPage } from './CustomerDashboardPage';
import { HostDashboardPage } from './HostDashboardPage';
import { HostOnboardingPage } from './HostOnboardingPage';
import { LoginPage } from './LoginPage';

const baseUser = {
  id: 'user-2',
  name: 'Priya Nair',
  email: 'priya@example.com',
  phone: '+919876543210',
  role: 'USER' as const,
  isHostOnboarded: false,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

const sampleHostProfile = {
  id: 'host-1',
  userId: 'user-2',
  fullName: 'Priya Nair',
  phone: '+919876543210',
  addressLine: '12 Indiranagar 100 Feet Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
  acceptedTerms: true,
  termsAcceptedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function renderApp(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/onboarding"
            element={
              <ProtectedRoute>
                <HostOnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/dashboard"
            element={
              <ProtectedRoute>
                <HostDashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 02 — User Dashboard, Host Onboarding & Host Dashboard', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders CustomerDashboard with empty states and Become a Host option', async () => {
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
              data: { accessToken: 'mem-token', user: baseUser },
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
                user: baseUser,
                hostProfile: null,
                summary: { upcomingBookingsCount: 0, savedChargersCount: 0 },
                bookings: [],
                savedChargers: [],
              },
            }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      })
    );

    renderApp('/dashboard');

    expect(
      await screen.findByRole('heading', { name: /welcome, priya nair/i })
    ).toBeInTheDocument();
    expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
    expect(screen.getByText('No saved chargers yet')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /become a host/i })
    ).toBeInTheDocument();
  });

  it('redirects non-onboarded user from /host/dashboard to /host/onboarding', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: { accessToken: 'mem-token', user: baseUser },
        }),
      })
    );

    renderApp('/host/dashboard');

    expect(
      await screen.findByRole('heading', { name: /host onboarding/i })
    ).toBeInTheDocument();
  });

  it('validates onboarding form, submits, and opens HostDashboard', async () => {
    const onboardedUser = { ...baseUser, isHostOnboarded: true };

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
              data: { accessToken: 'mem-token', user: baseUser },
            }),
          });
        }
        if (url.endsWith('/host/onboarding')) {
          return Promise.resolve({
            ok: true,
            status: 201,
            json: async () => ({
              success: true,
              data: { user: onboardedUser, hostProfile: sampleHostProfile },
            }),
          });
        }
        if (url.endsWith('/host/dashboard')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                user: onboardedUser,
                hostProfile: sampleHostProfile,
                stats: {
                  totalChargers: 0,
                  pendingBookingRequests: 0,
                  totalEarningsInr: 0,
                },
                chargers: [],
                bookingRequests: [],
                earningsHistory: [],
              },
            }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      })
    );

    renderApp('/host/onboarding');

    const submitBtn = await screen.findByRole('button', {
      name: /complete host onboarding/i,
    });
    fireEvent.click(submitBtn);
    expect(
      await screen.findByText(/enter a valid 6-digit indian pin code/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^address$/i), {
      target: { value: '12 Indiranagar 100 Feet Road' },
    });
    fireEvent.change(screen.getByLabelText(/^city$/i), {
      target: { value: 'Bengaluru' },
    });
    fireEvent.change(screen.getByLabelText(/^state$/i), {
      target: { value: 'Karnataka' },
    });
    fireEvent.change(screen.getByLabelText(/pin code/i), {
      target: { value: '560038' },
    });
    fireEvent.click(
      screen.getByRole('checkbox', { name: /i agree to the voltshare/i })
    );
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText('Host Profile Information')
      ).toBeInTheDocument();
    });
    expect(screen.getByText('No chargers listed yet')).toBeInTheDocument();
    expect(screen.getByText('No booking requests yet')).toBeInTheDocument();
    expect(screen.getByText('No earnings recorded yet')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /^add charger$/i })
    ).toBeInTheDocument();
  });
});
