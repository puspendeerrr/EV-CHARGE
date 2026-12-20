import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { sanitizeAnalyticsParams } from '../utils/analytics';
import { AboutPage } from './AboutPage';
import { FaqPage } from './FaqPage';
import { GuideDetailPage } from './GuideDetailPage';
import { GuidesPage } from './GuidesPage';
import { LocalChargingPage } from './LocalChargingPage';
import { LoginPage } from './LoginPage';
import { NotFoundPage } from './NotFoundPage';

function stubAnonymousFetch() {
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
      if (url.includes('/chargers')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: {
              chargers: [],
              pagination: { total: 0, page: 1, limit: 6, totalPages: 0 },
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
}

describe('Organic Growth, SEO, AEO, GEO & Local SEO Pages', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.head
      .querySelectorAll('script[data-voltshare-jsonld="true"]')
      .forEach((n) => n.remove());
  });

  it('renders AboutPage with GEO brand facts, payment disclaimer, canonical link, and Organization JSON-LD', async () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <AboutPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /about voltshare india/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Payment is handled directly between the customer and charger host/i
      )
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(document.title).toContain('About VoltShare India');
      expect(
        document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')
      ).toBe('https://voltshare.algorithyum.in/about');
      expect(
        document.head.querySelector('meta[name="robots"]')?.getAttribute('content')
      ).toBe('index, follow');
    });

    const jsonLdScripts = Array.from(
      document.head.querySelectorAll('script[data-voltshare-jsonld="true"]')
    ).map((s) => s.textContent ?? '');
    expect(jsonLdScripts.some((txt) => txt.includes('"@type":"Organization"'))).toBe(
      true
    );
  });

  it('renders FaqPage with AEO answers, connector comparison table, and FAQPage JSON-LD', async () => {
    render(
      <MemoryRouter initialEntries={['/faq']}>
        <FaqPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /frequently asked questions/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /what is ev charger sharing\?/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/indian ev connector comparison/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      const jsonLdScripts = Array.from(
        document.head.querySelectorAll('script[data-voltshare-jsonld="true"]')
      ).map((s) => s.textContent ?? '');
      expect(jsonLdScripts.some((txt) => txt.includes('"@type":"FAQPage"'))).toBe(
        true
      );
    });
  });

  it('renders GuidesPage 20-article roadmap and GuideDetailPage with Article JSON-LD', async () => {
    render(
      <MemoryRouter initialEntries={['/guides']}>
        <Routes>
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/guides/:slug" element={<GuideDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /ev charging guides & resources/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/20-Article India Roadmap/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Complete Guide to EV Charging in India/i)
    ).toBeInTheDocument();

    cleanup();

    render(
      <MemoryRouter
        initialEntries={['/guides/type-2-vs-ccs2-ev-charging-india']}
      >
        <Routes>
          <Route path="/guides/:slug" element={<GuideDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', {
        name: /Type 2 vs CCS2 EV Charging in India/i,
      })
    ).toBeInTheDocument();
    await waitFor(() => {
      const jsonLdScripts = Array.from(
        document.head.querySelectorAll('script[data-voltshare-jsonld="true"]')
      ).map((s) => s.textContent ?? '');
      expect(jsonLdScripts.some((txt) => txt.includes('"@type":"Article"'))).toBe(
        true
      );
    });
  });

  it('renders LocalChargingPage honestly using live API results, marks empty regional pages noindex, indexes populated pages, and falls back to 404 on invalid slugs', async () => {
    stubAnonymousFetch();

    render(
      <MemoryRouter initialEntries={['/ev-charging/haryana']}>
        <Routes>
          <Route
            path="/ev-charging/:locationSlug"
            element={<LocalChargingPage />}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: /ev charging in haryana/i })
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/no public chargers listed in haryana right now/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/0 available charger\(s\) currently listed/i)
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        document.head.querySelector('meta[name="robots"]')?.getAttribute('content')
      ).toBe('noindex, nofollow');
    });

    cleanup();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: {
            chargers: [
              {
                id: '11111111-1111-4111-8111-111111111111',
                hostProfileId: 'hp-1',
                title: 'Panipat Home Type 2 Charger',
                description: 'Covered residential charger.',
                locality: null,
                city: 'Panipat',
                state: 'Haryana',
                pinCode: '132103',
                approximateLatitude: null,
                approximateLongitude: null,
                locationPrecision: 'AREA_ONLY',
                connectorType: 'TYPE_2_AC',
                chargerPowerKw: 7.4,
                pricingType: 'PER_KWH',
                price: 16,
                isAvailable: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ],
            pagination: { total: 1, page: 1, limit: 6, totalPages: 1 },
          },
        }),
      })
    );

    render(
      <MemoryRouter initialEntries={['/ev-charging/panipat']}>
        <Routes>
          <Route
            path="/ev-charging/:locationSlug"
            element={<LocalChargingPage />}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByText('Panipat Home Type 2 Charger')
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        document.head.querySelector('meta[name="robots"]')?.getAttribute('content')
      ).toBe('index, follow');
    });

    cleanup();

    render(
      <MemoryRouter initialEntries={['/ev-charging/unknown-city-xyz']}>
        <Routes>
          <Route
            path="/ev-charging/:locationSlug"
            element={<LocalChargingPage />}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: /page not found/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        document.head.querySelector('meta[name="robots"]')?.getAttribute('content')
      ).toBe('noindex, nofollow');
    });
  });

  it('marks LoginPage and NotFoundPage as noindex, nofollow and strips PII from analytics params', async () => {
    stubAnonymousFetch();

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        document.head.querySelector('meta[name="robots"]')?.getAttribute('content')
      ).toBe('noindex, nofollow');
    });

    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/error 404/i)).toBeInTheDocument();

    const sanitized = sanitizeAnalyticsParams({
      city: 'Bengaluru',
      connector_type: 'TYPE_2_AC',
      password: 'secret',
      token: 'jwt-secret',
      email: 'user@example.com',
      phone: '+919876543210',
      address: '12 Private Lane',
      latitude: 12.9784,
      longitude: 77.6408,
    });

    expect(sanitized).toEqual({
      city: 'Bengaluru',
      connector_type: 'TYPE_2_AC',
    });
  });
});
