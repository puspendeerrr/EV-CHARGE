import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { AddChargerPage } from './AddChargerPage';
import { ChargerDetailsPage } from './ChargerDetailsPage';
import { EditChargerPage } from './EditChargerPage';
import { HostDashboardPage } from './HostDashboardPage';
import { PublicChargersPage } from './PublicChargersPage';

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

const hostProfile = {
  id: 'hp-1',
  userId: 'user-host-1',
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

function renderWithAuth(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route path="/chargers" element={<PublicChargersPage />} />
          <Route path="/chargers/:id" element={<ChargerDetailsPage />} />
          <Route
            path="/host/dashboard"
            element={
              <ProtectedRoute>
                <HostDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/chargers/new"
            element={
              <ProtectedRoute>
                <AddChargerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/chargers/:id/edit"
            element={
              <ProtectedRoute>
                <EditChargerPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 03 — Charger Listing UI & CRUD', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders public chargers empty state and populated charger cards', async () => {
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
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: { chargers: [] } }),
        });
      })
    );

    renderWithAuth('/chargers');
    expect(
      await screen.findByText('No matching chargers found')
    ).toBeInTheDocument();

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
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: { chargers: [sampleCharger] },
          }),
        });
      })
    );

    renderWithAuth('/chargers');
    expect(
      await screen.findByText('Indiranagar 7.4kW Type 2 Charger')
    ).toBeInTheDocument();
    expect(screen.getByText('₹18.00/kWh')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /view details/i })
    ).toBeInTheDocument();
  });

  it('renders ChargerDetailsPage with honest unavailable status when DB isAvailable is false', async () => {
    const unavailableCharger = { ...sampleCharger, isAvailable: false };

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
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: { charger: unavailableCharger },
          }),
        });
      })
    );

    renderWithAuth(`/chargers/${sampleCharger.id}`);
    expect(
      await screen.findByText('Currently Unavailable')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/currently marked unavailable by the host/i)
    ).toBeInTheDocument();
  });

  it('validates and creates a new charger on AddChargerPage', async () => {
    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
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
      if (url.endsWith('/chargers')) {
        return Promise.resolve({
          ok: true,
          status: 201,
          json: async () => ({
            success: true,
            data: { charger: sampleCharger },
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
              hostProfile,
              stats: {
                totalChargers: 1,
                pendingBookingRequests: 0,
                totalEarningsInr: 0,
              },
              chargers: [sampleCharger],
              bookingRequests: [],
              earningsHistory: [],
            },
          }),
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithAuth('/host/chargers/new');

    const publishBtn = await screen.findByRole('button', {
      name: /publish charger/i,
    });
    fireEvent.click(publishBtn);
    expect(
      await screen.findByText(/title must be at least 3 characters/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/charger title/i), {
      target: { value: sampleCharger.title },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: sampleCharger.description },
    });
    fireEvent.change(screen.getByLabelText(/^address$/i), {
      target: { value: sampleCharger.address },
    });
    fireEvent.change(screen.getByLabelText(/^city$/i), {
      target: { value: sampleCharger.city },
    });
    fireEvent.change(screen.getByLabelText(/^state$/i), {
      target: { value: sampleCharger.state },
    });
    fireEvent.change(screen.getByLabelText(/pin code/i), {
      target: { value: sampleCharger.pinCode },
    });
    fireEvent.change(screen.getByLabelText(/charger power/i), {
      target: { value: '7.4' },
    });
    fireEvent.change(screen.getByLabelText(/price \(inr/i), {
      target: { value: '18' },
    });

    fireEvent.click(publishBtn);

    expect(
      await screen.findByText('Host Profile Information')
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Indiranagar 7.4kW Type 2 Charger')
    ).toBeInTheDocument();
  });

  it('edits a charger on EditChargerPage and confirms deletion on HostDashboardPage', async () => {
    const updatedCharger = { ...sampleCharger, price: 24 };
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
        if (url.endsWith(`/chargers/${sampleCharger.id}`) && method === 'PATCH') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { charger: updatedCharger },
            }),
          });
        }
        if (url.endsWith(`/chargers/${sampleCharger.id}`) && method === 'DELETE') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, message: 'Deleted' }),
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
                hostProfile,
                stats: {
                  totalChargers: 1,
                  pendingBookingRequests: 0,
                  totalEarningsInr: 0,
                },
                chargers: [updatedCharger],
                bookingRequests: [],
                earningsHistory: [],
              },
            }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      }
    );
    vi.stubGlobal('fetch', fetchMock);

    renderWithAuth(`/host/chargers/${sampleCharger.id}/edit`);

    const saveBtn = await screen.findByRole('button', {
      name: /save changes/i,
    });
    fireEvent.change(screen.getByLabelText(/price \(inr/i), {
      target: { value: '24' },
    });
    fireEvent.click(saveBtn);

    expect(
      await screen.findByText('Indiranagar 7.4kW Type 2 Charger')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^delete$/i }));
    expect(
      await screen.findByText('Confirm Charger Deletion')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /confirm delete/i }));
    await waitFor(() => {
      expect(screen.getByText('No chargers listed yet')).toBeInTheDocument();
    });
  });

  it('renders public ChargerDetailsPage with locality and approximate area without exposing exact address', async () => {
    const publicSanitizedCharger = {
      id: sampleCharger.id,
      hostProfileId: sampleCharger.hostProfileId,
      hostName: sampleCharger.hostName,
      title: sampleCharger.title,
      description: sampleCharger.description,
      locality: 'Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560038',
      approximateLatitude: 12.9875,
      approximateLongitude: 77.6375,
      locationPrecision: 'APPROXIMATE' as const,
      connectorType: sampleCharger.connectorType,
      chargerPowerKw: sampleCharger.chargerPowerKw,
      pricingType: sampleCharger.pricingType,
      price: sampleCharger.price,
      isAvailable: true,
      createdAt: sampleCharger.createdAt,
      updatedAt: sampleCharger.updatedAt,
    };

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
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: { charger: publicSanitizedCharger },
          }),
        });
      })
    );

    renderWithAuth(`/chargers/${sampleCharger.id}`);

    expect(
      await screen.findByText(/Indiranagar, Bengaluru, Karnataka — 560038/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Exact street address and navigation pin are revealed/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Approximate area/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/12 Indiranagar 100 Feet Road/i)
    ).not.toBeInTheDocument();
  });
});
