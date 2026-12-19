import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App Foundation', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the marketplace heading, layout, and health status', async () => {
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
            status: 'ok',
            server: 'ok',
            database: 'connected',
            timestamp: new Date().toISOString(),
          }),
        });
      })
    );

    render(<App />);
    expect(screen.getByText('VoltShare India')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /find trusted private ev chargers/i,
      })
    ).toBeInTheDocument();
    expect(
      await screen.findByText('API & Database Connected')
    ).toBeInTheDocument();
  });
});
