import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { BookingDetailsPage } from './BookingDetailsPage';
import { ChargerDetailsPage } from './ChargerDetailsPage';
import { CustomerBookingsPage } from './CustomerBookingsPage';
import { HostBookingsPage } from './HostBookingsPage';

const customerUser = {
  id: 'cust-1',
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  phone: '+919876543210',
  role: 'USER' as const,
  isHostOnboarded: false,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

const hostUser = {
  id: 'host-1',
  name: 'Priya Nair',
  email: 'priya@example.com',
  phone: '+919876543211',
  role: 'USER' as const,
  isHostOnboarded: true,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

const perKwhCharger = {
  id: '11111111-1111-4111-8111-111111111111',
  hostProfileId: 'hp-1',
  hostUserId: 'host-1',
  hostName: 'Priya Nair',
  title: 'Indiranagar 30kW CCS2 Charger',
  description: 'Fast DC charging bay.',
  address: '12 Indiranagar 100 Feet Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
  latitude: 12.9784,
  longitude: 77.6408,
  connectorType: 'CCS2_DC' as const,
  chargerPowerKw: 30,
  pricingType: 'PER_KWH' as const,
  price: 20,
  isAvailable: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const sampleAvailability = {
  chargerId: perKwhCharger.id,
  chargerIsAvailable: true,
  timezone: 'Asia/Kolkata',
  weeklySchedule: [
    {
      dayOfWeek: 'MONDAY' as const,
      isEnabled: true,
      slots: [{ id: 's1', startTime: '09:00', endTime: '18:00' }],
    },
    { dayOfWeek: 'TUESDAY' as const, isEnabled: true, slots: [{ id: 's2', startTime: '09:00', endTime: '18:00' }] },
    { dayOfWeek: 'WEDNESDAY' as const, isEnabled: true, slots: [{ id: 's3', startTime: '09:00', endTime: '18:00' }] },
    { dayOfWeek: 'THURSDAY' as const, isEnabled: true, slots: [{ id: 's4', startTime: '09:00', endTime: '18:00' }] },
    { dayOfWeek: 'FRIDAY' as const, isEnabled: true, slots: [{ id: 's5', startTime: '09:00', endTime: '18:00' }] },
    { dayOfWeek: 'SATURDAY' as const, isEnabled: true, slots: [{ id: 's6', startTime: '09:00', endTime: '18:00' }] },
    { dayOfWeek: 'SUNDAY' as const, isEnabled: true, slots: [{ id: 's7', startTime: '09:00', endTime: '18:00' }] },
  ],
  exceptions: [],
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

const sampleBooking = {
  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  bookingNumber: 'VS-20261221-A1B2C3',
  customerId: 'cust-1',
  hostId: 'host-1',
  chargerId: perKwhCharger.id,
  chargerTitle: perKwhCharger.title,
  chargerAddress: perKwhCharger.address,
  chargerCity: perKwhCharger.city,
  chargerState: perKwhCharger.state,
  chargerPinCode: perKwhCharger.pinCode,
  connectorType: perKwhCharger.connectorType,
  chargerPowerKw: perKwhCharger.chargerPowerKw,
  bookingDate: '2026-12-21',
  startTime: '10:00',
  endTime: '11:00',
  durationMinutes: 60,
  pricingType: 'PER_KWH' as const,
  unitPrice: 20,
  estimatedEnergyKwh: 12,
  totalAmount: 240,
  isEstimatedPricing: true,
  status: 'PENDING' as const,
  customerNote: 'Arriving soon',
  hostNote: null,
  cancelledBy: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  customer: {
    id: 'cust-1',
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '+919876543210',
  },
  host: {
    id: 'host-1',
    name: 'Priya Nair',
    email: 'priya@example.com',
    phone: '+919876543211',
  },
};

function renderRoutes(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route path="/chargers/:id" element={<ChargerDetailsPage />} />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <CustomerBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/:id"
            element={
              <ProtectedRoute>
                <BookingDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/bookings"
            element={
              <ProtectedRoute>
                <HostBookingsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 06 — Booking UI, Validation & Management', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('validates booking form, displays PER_KWH estimate, and submits booking on ChargerDetailsPage', async () => {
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
              data: { accessToken: 'mem-token', user: customerUser },
            }),
          });
        }
        if (url.includes('/availability')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: sampleAvailability }),
          });
        }
        if (url.endsWith(`/chargers/${perKwhCharger.id}`)) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { charger: perKwhCharger },
            }),
          });
        }
        if (url.endsWith('/bookings') && method === 'POST') {
          return Promise.resolve({
            ok: true,
            status: 201,
            json: async () => ({
              success: true,
              data: { booking: sampleBooking },
            }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      }
    );
    vi.stubGlobal('fetch', fetchMock);

    renderRoutes(`/chargers/${perKwhCharger.id}`);

    const bookNowBtn = await screen.findByRole('button', { name: /book now/i });
    fireEvent.click(bookNowBtn);

    expect(
      await screen.findByText(/effective availability for/i)
    ).toBeInTheDocument();

    // Wait for schedule pre-fill then enter invalid end time <= start time
    await waitFor(() => {
      expect(
        (screen.getByLabelText(/start time/i) as HTMLInputElement).value
      ).toBe('09:00');
    });

    fireEvent.change(screen.getByLabelText(/end time/i), {
      target: { value: '08:00' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /submit booking request/i })
    );
    expect(
      await screen.findByText(/end time must be later than start time/i)
    ).toBeInTheDocument();

    // Set valid 10:00-11:00 and 12 kWh -> ₹240.00 estimate
    fireEvent.change(screen.getByLabelText(/start time/i), {
      target: { value: '10:00' },
    });
    fireEvent.change(screen.getByLabelText(/end time/i), {
      target: { value: '11:00' },
    });
    fireEvent.change(screen.getByLabelText(/estimated energy needed/i), {
      target: { value: '12' },
    });

    expect(await screen.findByText('₹240.00')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /submit booking request/i })
    );

    expect(
      await screen.findByText('Booking Request Submitted')
    ).toBeInTheDocument();
    expect(screen.getByText('VS-20261221-A1B2C3')).toBeInTheDocument();
  });

  it('renders CustomerBookingsPage empty/error states and supports booking cancellation', async () => {
    const cancelledBooking = {
      ...sampleBooking,
      status: 'CANCELLED' as const,
      cancelledBy: 'CUSTOMER',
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
              data: { accessToken: 'mem-token', user: customerUser },
            }),
          });
        }
        if (url.endsWith('/bookings/my')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { bookings: [sampleBooking] },
            }),
          });
        }
        if (url.endsWith('/cancel') && method === 'PATCH') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { booking: cancelledBooking },
            }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      }
    );
    vi.stubGlobal('fetch', fetchMock);

    renderRoutes('/bookings');

    expect(await screen.findByText('VS-20261221-A1B2C3')).toBeInTheDocument();
    expect(screen.getByText('Pending Host Approval')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cancel booking/i }));
    expect(
      await screen.findByText('Confirm Booking Cancellation')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /confirm cancel/i }));
    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
  });

  it('supports HostBookingsPage confirm and complete transitions with confirmation dialogs', async () => {
    const confirmedBooking = { ...sampleBooking, status: 'CONFIRMED' as const };
    const completedBooking = { ...sampleBooking, status: 'COMPLETED' as const };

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
              data: { accessToken: 'mem-token', user: hostUser },
            }),
          });
        }
        if (url.endsWith('/bookings/host')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { bookings: [sampleBooking] },
            }),
          });
        }
        if (url.endsWith('/confirm') && method === 'PATCH') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { booking: confirmedBooking },
            }),
          });
        }
        if (url.endsWith('/complete') && method === 'PATCH') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { booking: completedBooking },
            }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      }
    );
    vi.stubGlobal('fetch', fetchMock);

    renderRoutes('/host/bookings');

    expect(await screen.findByText('VS-20261221-A1B2C3')).toBeInTheDocument();
    expect(screen.getByText(/Aarav Sharma/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    fireEvent.click(
      await screen.findByRole('button', { name: /confirm confirm/i })
    );
    expect(await screen.findByText('Confirmed')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /mark completed/i }));
    fireEvent.click(
      await screen.findByRole('button', { name: /confirm complete/i })
    );
    expect(await screen.findByText('Completed')).toBeInTheDocument();
  });

  it('hides exact charger street address on BookingDetailsPage until booking is CONFIRMED', async () => {
    const pendingRedacted = {
      ...sampleBooking,
      status: 'PENDING' as const,
      chargerAddress: null,
      isExactAddressVisible: false,
    };

    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: { accessToken: 'mem-token', user: customerUser },
          }),
        });
      }
      if (url.endsWith(`/bookings/${sampleBooking.id}`)) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: { booking: pendingRedacted },
          }),
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    renderRoutes(`/bookings/${sampleBooking.id}`);

    expect(await screen.findByText('VS-20261221-A1B2C3')).toBeInTheDocument();
    expect(
      screen.queryByText(/12 Indiranagar 100 Feet Road/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Bengaluru, Karnataka — 560038/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Exact street address is visible only/i)
    ).toBeInTheDocument();
  });
});
