import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { ChargerDetailsPage } from './ChargerDetailsPage';
import { PublicChargersPage } from './PublicChargersPage';

const chargerWithCoords = {
  id: '11111111-1111-4111-8111-111111111111',
  hostProfileId: 'hp-1',
  hostName: 'Priya Nair',
  title: 'Indiranagar Type 2 Charger',
  description: 'Covered residential parking bay.',
  address: '12 100 Feet Road',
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

const chargerWithoutCoords = {
  ...chargerWithCoords,
  id: '22222222-2222-4222-8222-222222222222',
  title: 'Koramangala 15A Socket',
  pinCode: '560034',
  latitude: null,
  longitude: null,
  connectorType: 'SOCKET_15A' as const,
  chargerPowerKw: 3.3,
  pricingType: 'PER_HOUR' as const,
  price: 50,
};

function renderChargersPage() {
  return render(
    <MemoryRouter initialEntries={['/chargers']}>
      <AuthProvider>
        <Routes>
          <Route path="/chargers" element={<PublicChargersPage />} />
          <Route path="/chargers/:id" element={<ChargerDetailsPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 04 — Charger Search, Filters, Pagination & Google Maps Fallback', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it('calls backend search API with filters, supports clear filters and pagination', async () => {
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

      if (url.includes('page=2')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: {
              chargers: [chargerWithoutCoords],
              pagination: { total: 2, page: 2, limit: 9, totalPages: 2 },
            },
          }),
        });
      }

      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: {
            chargers: [chargerWithCoords, chargerWithoutCoords],
            pagination: { total: 2, page: 1, limit: 9, totalPages: 2 },
          },
        }),
      });
    });

    vi.stubGlobal('fetch', fetchMock);

    renderChargersPage();

    expect(
      await screen.findByText('Indiranagar Type 2 Charger')
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/connector type/i), {
      target: { value: 'TYPE_2_AC' },
    });
    fireEvent.change(screen.getByLabelText(/^city$/i), {
      target: { value: 'Bengaluru' },
    });

    await waitFor(() => {
      const calledUrls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(
        calledUrls.some(
          (u) =>
            u.includes('/chargers?') &&
            u.includes('connectorType=TYPE_2_AC') &&
            u.includes('city=Bengaluru')
        )
      ).toBe(true);
    });

    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(
      await screen.findByText('Koramangala 15A Socket')
    ).toBeInTheDocument();
    await waitFor(() => {
      const calledUrls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(calledUrls.some((u) => u.includes('page=2'))).toBe(true);
    });

    fireEvent.click(
      screen.getByRole('button', { name: /clear all filters/i })
    );
    expect(
      await screen.findByText('Indiranagar Type 2 Charger')
    ).toBeInTheDocument();
    expect(
      (screen.getByLabelText(/^city$/i) as HTMLInputElement).value
    ).toBe('');
  });

  it('handles missing Google Maps API key and chargers without coordinates gracefully', async () => {
    vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '');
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
            data: {
              chargers: [chargerWithCoords, chargerWithoutCoords],
              pagination: { total: 2, page: 1, limit: 9, totalPages: 1 },
            },
          }),
        });
      })
    );

    renderChargersPage();

    expect(
      await screen.findByText('Indiranagar Type 2 Charger')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /map view/i }));

    expect(
      await screen.findByText('Google Maps is not configured')
    ).toBeInTheDocument();
    expect(screen.getByText(/VITE_GOOGLE_MAPS_API_KEY/)).toBeInTheDocument();
    expect(
      screen.getByText(/1 of 2 visible charger\(s\) have map coordinates/i)
    ).toBeInTheDocument();
  });

  it('requests geolocation only on click and handles permission denial gracefully', async () => {
    const getCurrentPosition = vi.fn((_success, error) => {
      error({ code: 1, PERMISSION_DENIED: 1 });
    });

    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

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
            data: {
              chargers: [chargerWithCoords],
              pagination: { total: 1, page: 1, limit: 9, totalPages: 1 },
            },
          }),
        });
      })
    );

    renderChargersPage();

    expect(
      await screen.findByText('Indiranagar Type 2 Charger')
    ).toBeInTheDocument();
    expect(getCurrentPosition).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /use my location/i }));
    });

    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(
      screen.getByText(/location permission was denied/i)
    ).toBeInTheDocument();
  });
});
