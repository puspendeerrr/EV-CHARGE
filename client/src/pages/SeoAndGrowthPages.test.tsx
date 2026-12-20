import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { ALL_FAQ_ITEMS } from '../data/faqData';
import { LEGACY_GUIDE_SLUG_REDIRECTS } from '../data/guidesData';
import { sanitizeAnalyticsParams } from '../utils/analytics';
import { AboutPage } from './AboutPage';
import { CustomerGuidePage } from './CustomerGuidePage';
import { FaqPage } from './FaqPage';
import { GuideDetailPage } from './GuideDetailPage';
import { GuidesPage } from './GuidesPage';
import { HostGuidePage } from './HostGuidePage';
import { HowItWorksPage } from './HowItWorksPage';
import { LocalChargingPage } from './LocalChargingPage';
import { LoginPage } from './LoginPage';
import { NotFoundPage } from './NotFoundPage';
import { SupportPage } from './SupportPage';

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

  it('renders FaqPage with all 18 Customer and Host AEO answers, connector comparison table, and FAQPage JSON-LD', async () => {
    render(
      <MemoryRouter initialEntries={['/faq']}>
        <FaqPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /frequently asked questions/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /how does private ev charger sharing work\?/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /how can i share my private ev charger\?/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/indian ev connector comparison/i)
    ).toBeInTheDocument();
    expect(ALL_FAQ_ITEMS).toHaveLength(18);

    await waitFor(() => {
      const jsonLdScripts = Array.from(
        document.head.querySelectorAll('script[data-voltshare-jsonld="true"]')
      ).map((s) => s.textContent ?? '');
      const faqSchema = jsonLdScripts.find((txt) =>
        txt.includes('"@type":"FAQPage"')
      );
      expect(faqSchema).toBeDefined();
      const parsed = JSON.parse(faqSchema ?? '{}') as {
        mainEntity?: unknown[];
      };
      expect(parsed.mainEntity).toHaveLength(18);
    });
  });

  it('renders HowItWorksPage, CustomerGuidePage, HostGuidePage, and SupportPage with canonical metadata and brand consistency', async () => {
    render(
      <MemoryRouter initialEntries={['/how-it-works']}>
        <HowItWorksPage />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', { name: /how voltshare india works/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')
      ).toBe('https://voltshare.algorithyum.in/how-it-works');
    });

    cleanup();

    render(
      <MemoryRouter initialEntries={['/customer-guide']}>
        <CustomerGuidePage />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', { name: /voltshare india customer guide/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')
      ).toBe('https://voltshare.algorithyum.in/customer-guide');
    });

    cleanup();

    render(
      <MemoryRouter initialEntries={['/host-guide']}>
        <HostGuidePage />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', { name: /voltshare india charger host guide/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')
      ).toBe('https://voltshare.algorithyum.in/host-guide');
    });

    cleanup();

    render(
      <MemoryRouter initialEntries={['/support']}>
        <SupportPage />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', { name: /voltshare india support information/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')
      ).toBe('https://voltshare.algorithyum.in/support');
    });
  });

  it('renders GuidesPage, canonical GEO guide details with facts/sources/Article JSON-LD, and redirects legacy slugs', async () => {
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
      screen.getByText(/Private EV Charger Sharing in India: Complete Guide/i)
    ).toBeInTheDocument();

    cleanup();

    render(
      <MemoryRouter
        initialEntries={['/guides/type-2-vs-ccs2-ev-charging-india']}
      >
        <Routes>
          {Object.entries(LEGACY_GUIDE_SLUG_REDIRECTS).map(
            ([oldSlug, newSlug]) => (
              <Route
                key={oldSlug}
                path={`/guides/${oldSlug}`}
                element={<Navigate to={`/guides/${newSlug}`} replace />}
              />
            )
          )}
          <Route path="/guides/:slug" element={<GuideDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', {
        name: /EV Charging Connector Compatibility Guide/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /verified facts/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /primary references & editorial attribution/i,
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
