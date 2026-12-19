import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MainLayout } from '../components/layout/MainLayout';
import { AuthProvider } from '../context/AuthContext';
import { HomePage } from './HomePage';
import { PublicChargersPage } from './PublicChargersPage';

describe('UI/UX Redesign — HomePage, Hero Search & Responsive Navigation', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders HomePage hero, How It Works, featured real chargers, and navigates hero search to /chargers', async () => {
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
        if (url.endsWith('/health')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              status: 'ok',
              server: 'ok',
              database: 'connected',
              timestamp: new Date().toISOString(),
            }),
          });
        }
        if (url.includes('/chargers')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                chargers: [
                  {
                    id: '11111111-1111-4111-8111-111111111111',
                    hostProfileId: 'hp-1',
                    title: 'Indiranagar Fast 30kW CCS2',
                    description: 'Public featured bay.',
                    address: '100 Feet Road',
                    city: 'Bengaluru',
                    state: 'Karnataka',
                    pinCode: '560038',
                    latitude: 12.9784,
                    longitude: 77.6408,
                    connectorType: 'CCS2_DC',
                    chargerPowerKw: 30,
                    pricingType: 'PER_KWH',
                    price: 20,
                    isAvailable: true,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  },
                ],
                pagination: { total: 1, page: 1, limit: 9, totalPages: 1 },
              },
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
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/chargers" element={<PublicChargersPage />} />
            </Routes>
          </MainLayout>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      await screen.findByText('Indiranagar Fast 30kW CCS2')
    ).toBeInTheDocument();
    expect(screen.getByText('How VoltShare India Works')).toBeInTheDocument();

    // Open mobile menu toggle
    const menuToggle = screen.getByRole('button', { name: /open menu/i });
    fireEvent.click(menuToggle);
    expect(
      screen.getByRole('navigation', { name: /mobile navigation/i })
    ).toBeInTheDocument();

    // Submit hero search
    const searchInput = screen.getByLabelText(
      /search by city, locality, or pin code/i
    );
    fireEvent.change(searchInput, { target: { value: 'Bengaluru' } });
    fireEvent.click(screen.getByRole('button', { name: /find chargers/i }));

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: /find ev chargers/i })
      ).toBeInTheDocument()
    );
  });
});
