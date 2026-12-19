import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mockUpdateServiceWorker = vi.fn().mockResolvedValue(undefined);
let mockNeedRefresh = false;

vi.mock('virtual:pwa-register/react', async () => {
  const React = await import('react');
  return {
    useRegisterSW: () => {
      const [needRefresh, setNeedRefresh] = React.useState(mockNeedRefresh);
      const [offlineReady, setOfflineReady] = React.useState(false);
      return {
        needRefresh: [needRefresh, setNeedRefresh],
        offlineReady: [offlineReady, setOfflineReady],
        updateServiceWorker: mockUpdateServiceWorker,
      };
    },
  };
});

import App from '../App';

function stubHealthyOnlineFetch() {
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
              chargers: [],
              pagination: { total: 0, page: 1, limit: 9, totalPages: 1 },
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

describe('VoltShare India PWA — Install, Update & Offline Fallback', () => {
  const originalUserAgent = navigator.userAgent;
  const originalPlatform = navigator.platform;
  const originalOnLine = navigator.onLine;
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    mockNeedRefresh = false;
    mockUpdateServiceWorker.mockClear();
    vi.unstubAllGlobals();
    Object.defineProperty(navigator, 'userAgent', {
      value: originalUserAgent,
      configurable: true,
    });
    Object.defineProperty(navigator, 'platform', {
      value: originalPlatform,
      configurable: true,
    });
    Object.defineProperty(navigator, 'onLine', {
      value: originalOnLine,
      configurable: true,
    });
    Object.defineProperty(window, 'matchMedia', {
      value: originalMatchMedia,
      configurable: true,
    });
  });

  it('shows Install App when beforeinstallprompt fires, prompts on click, and hides after installation', async () => {
    stubHealthyOnlineFetch();
    render(<App />);

    expect(
      screen.queryByRole('button', { name: /install voltshare/i })
    ).not.toBeInTheDocument();

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    installEvent.prompt = promptMock;
    installEvent.userChoice = Promise.resolve({
      outcome: 'accepted',
      platform: 'web',
    });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    const installBtn = await screen.findByRole('button', {
      name: /install voltshare/i,
    });
    fireEvent.click(installBtn);

    await waitFor(() => {
      expect(promptMock).toHaveBeenCalledTimes(1);
    });

    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: /install voltshare/i })
      ).not.toBeInTheDocument();
    });
  });

  it('hides Install App when already running in standalone mode', async () => {
    stubHealthyOnlineFetch();
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(display-mode: standalone)',
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    render(<App />);
    await screen.findByText('API & Database Connected');

    const installEvent = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
    };
    installEvent.prompt = vi.fn();
    installEvent.userChoice = Promise.resolve({
      outcome: 'dismissed',
      platform: 'web',
    });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    expect(
      screen.queryByRole('button', { name: /install voltshare/i })
    ).not.toBeInTheDocument();
  });

  it('shows iOS Safari Add to Home Screen guidance when opened on iPhone Safari', async () => {
    stubHealthyOnlineFetch();
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    });

    render(<App />);

    const installBtn = await screen.findByRole('button', {
      name: /install voltshare app on iphone or ipad/i,
    });
    fireEvent.click(installBtn);

    expect(
      await screen.findByRole('dialog', {
        name: /install voltshare on iphone & ipad/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Add to Home Screen/i)).toBeInTheDocument();
  });

  it('shows Update prompt when a new service worker is ready and activates update on click', async () => {
    stubHealthyOnlineFetch();
    mockNeedRefresh = true;

    render(<App />);

    expect(screen.getByText('Update available')).toBeInTheDocument();
    const updateBtn = screen.getByRole('button', { name: /^update$/i });
    fireEvent.click(updateBtn);

    await waitFor(() => {
      expect(mockUpdateServiceWorker).toHaveBeenCalledWith(true);
    });
  });

  it('renders offline fallback view when offline and restores live content on Retry connection', async () => {
    stubHealthyOnlineFetch();
    render(<App />);

    await screen.findByText('API & Database Connected');

    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    });
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });

    expect(
      await screen.findByRole('heading', {
        name: /internet connection unavailable/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Cached offline vs Live data/i)).toBeInTheDocument();

    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    });

    const retryBtn = screen.getByRole('button', {
      name: /retry connection/i,
    });
    fireEvent.click(retryBtn);

    await waitFor(() => {
      expect(
        screen.queryByRole('heading', {
          name: /internet connection unavailable/i,
        })
      ).not.toBeInTheDocument();
    });
    expect(
      await screen.findByRole('heading', {
        name: /find trusted private ev chargers/i,
      })
    ).toBeInTheDocument();
  });
});
