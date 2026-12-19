import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { ChargerAvailabilityPage } from './ChargerAvailabilityPage';
import { ChargerDetailsPage } from './ChargerDetailsPage';

const onboardedUser = {
  id: 'user-host-1',
  name: 'Priya Nair',
  email: 'priya@example.com',
  phone: '+919876543210',
  role: 'USER' as const,
  isHostOnboarded: true,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

const sampleCharger = {
  id: '11111111-1111-4111-8111-111111111111',
  hostProfileId: 'hp-1',
  hostName: 'Priya Nair',
  title: 'Indiranagar 7.4kW Type 2 Charger',
  description: 'Covered residential parking with dedicated Type 2 AC wallbox.',
  address: '12 Indiranagar 100 Feet Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
  latitude: 12.9784,
  longitude: 77.6408,
  connectorType: 'TYPE_2_AC' as const,
  chargerPowerKw: 7.4,
  pricingType: 'PER_KWH' as const,
  price: 18,
  isAvailable: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const sampleAvailability = {
  chargerId: sampleCharger.id,
  chargerIsAvailable: true,
  timezone: 'Asia/Kolkata',
  weeklySchedule: [
    {
      dayOfWeek: 'MONDAY' as const,
      isEnabled: true,
      slots: [{ id: 's1', startTime: '09:00', endTime: '18:00' }],
    },
    { dayOfWeek: 'TUESDAY' as const, isEnabled: false, slots: [] },
    { dayOfWeek: 'WEDNESDAY' as const, isEnabled: false, slots: [] },
    { dayOfWeek: 'THURSDAY' as const, isEnabled: false, slots: [] },
    { dayOfWeek: 'FRIDAY' as const, isEnabled: false, slots: [] },
    { dayOfWeek: 'SATURDAY' as const, isEnabled: false, slots: [] },
    { dayOfWeek: 'SUNDAY' as const, isEnabled: false, slots: [] },
  ],
  exceptions: [
    {
      id: 'ex-1',
      date: '2026-12-25',
      isAvailable: false,
      reason: 'Holiday closure',
      slots: [],
    },
    {
      id: 'ex-2',
      date: '2026-12-27',
      isAvailable: true,
      reason: 'Special weekend hours',
      slots: [{ id: 's2', startTime: '10:00', endTime: '14:00' }],
    },
  ],
  effectiveSchedule: {
    date: '2026-12-21',
    dayOfWeek: 'MONDAY' as const,
    timezone: 'Asia/Kolkata',
    source: 'WEEKLY' as const,
    isAvailable: true,
    reason: null,
    slots: [{ id: 's1', startTime: '09:00', endTime: '18:00' }],
  },
};

function renderWithAuth(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route path="/chargers/:id" element={<ChargerDetailsPage />} />
          <Route
            path="/host/chargers/:id/availability"
            element={
              <ProtectedRoute>
                <ChargerAvailabilityPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 05 — Charger Availability UI & Public Schedule', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('displays weekly schedule, blocked dates, and custom date schedules on public ChargerDetailsPage', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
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
        if (url.endsWith('/availability')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: sampleAvailability }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: { charger: sampleCharger } }),
        });
      })
    );

    renderWithAuth(`/chargers/${sampleCharger.id}`);

    expect(
      await screen.findByText('Availability Schedule')
    ).toBeInTheDocument();
    expect(screen.getByText('Asia/Kolkata (24-hr)')).toBeInTheDocument();
    expect(screen.getByText('09:00–18:00')).toBeInTheDocument();
    expect(screen.getByText('2026-12-25')).toBeInTheDocument();
    expect(screen.getByText('Holiday closure')).toBeInTheDocument();
    expect(screen.getByText('2026-12-27')).toBeInTheDocument();
    expect(screen.getByText('10:00–14:00')).toBeInTheDocument();
  });

  it('validates invalid time ranges and saves weekly schedule + date exceptions on ChargerAvailabilityPage', async () => {
    const newException = {
      id: 'ex-new',
      date: '2026-12-31',
      isAvailable: false,
      reason: 'New Year Maintenance',
      slots: [],
    };

    const fetchMock = vi.fn().mockImplementation(
      (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.endsWith('/auth/refresh')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { accessToken: 'mem-token', user: onboardedUser },
            }),
          });
        }
        if (url.endsWith('/host/chargers')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { chargers: [sampleCharger] },
            }),
          });
        }
        if (url.endsWith('/availability') && method === 'GET') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: sampleAvailability }),
          });
        }
        if (url.endsWith('/availability') && method === 'PUT') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: sampleAvailability }),
          });
        }
        if (url.endsWith('/availability/exceptions') && method === 'POST') {
          return Promise.resolve({
            ok: true,
            status: 201,
            json: async () => ({
              success: true,
              data: { exception: newException },
            }),
          });
        }
        if (url.includes('/availability/exceptions/') && method === 'DELETE') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, message: 'Removed' }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      }
    );

    vi.stubGlobal('fetch', fetchMock);

    renderWithAuth(`/host/chargers/${sampleCharger.id}/availability`);

    expect(
      await screen.findByText('Weekly Availability Schedule')
    ).toBeInTheDocument();

    // Test invalid closing time <= opening time
    fireEvent.change(screen.getByLabelText('Monday slot 1 end time'), {
      target: { value: '08:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    expect(
      await screen.findByText(/closing time must be later than opening time/i)
    ).toBeInTheDocument();

    // Fix time and save weekly schedule
    fireEvent.change(screen.getByLabelText('Monday slot 1 end time'), {
      target: { value: '18:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    expect(
      await screen.findByText('Weekly availability schedule saved.')
    ).toBeInTheDocument();

    // Add blocked date exception
    fireEvent.change(screen.getByLabelText(/^date$/i), {
      target: { value: '2026-12-31' },
    });
    fireEvent.change(screen.getByLabelText(/reason/i), {
      target: { value: 'New Year Maintenance' },
    });
    fireEvent.click(screen.getByRole('button', { name: /block date/i }));

    expect(
      await screen.findByText('Marked 2026-12-31 unavailable.')
    ).toBeInTheDocument();
    expect(screen.getByText('2026-12-31')).toBeInTheDocument();

    // Delete exception
    const removeButtons = screen.getAllByRole('button', { name: /remove/i });
    fireEvent.click(removeButtons[removeButtons.length - 1]);
    await waitFor(() => {
      expect(screen.getByText('Date exception removed.')).toBeInTheDocument();
    });
  });
});
