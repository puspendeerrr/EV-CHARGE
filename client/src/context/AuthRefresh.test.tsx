import { useEffect, useRef } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import { refreshSession } from '../services/auth.service';

const sampleUser = {
  id: 'user-1',
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  phone: '+919876543210',
  role: 'USER' as const,
  isHostOnboarded: false,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

function Harness({
  onReady,
}: {
  onReady: (auth: ReturnType<typeof useAuth>) => void;
}) {
  const auth = useAuth();
  const callbackIdentities = useRef<Set<unknown>>(new Set());
  callbackIdentities.current.add(auth.authorizedRequest);

  useEffect(() => {
    onReady(auth);
  }, [auth, onReady]);

  return (
    <div>
      <span data-testid="auth-state">
        {auth.isAuthenticated ? 'authenticated' : 'anonymous'}
      </span>
      <span data-testid="callback-count">
        {callbackIdentities.current.size}
      </span>
    </div>
  );
}

describe('VS-H01 & VS-M01 — Single-Flight Token Refresh & Recoverable Failure Handling', () => {
  const originalLocks = navigator.locks;

  afterEach(() => {
    vi.unstubAllGlobals();
    Object.defineProperty(navigator, 'locks', {
      value: originalLocks,
      configurable: true,
    });
  });

  it('deduplicates 5 simultaneous 401 requests into 1 refresh request, retries all 5, and keeps authorizedRequest identity stable', async () => {
    let refreshCalls = 0;
    let protectedCalls = 0;
    let resolvePendingRefresh!: (value: Response) => void;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const authHeader = (init?.headers as Record<string, string> | undefined)
          ?.Authorization;

        if (url.endsWith('/auth/refresh')) {
          refreshCalls += 1;
          if (refreshCalls === 1) {
            return Promise.resolve({
              ok: true,
              status: 200,
              json: async () => ({
                success: true,
                data: { accessToken: 'token-v1', user: sampleUser },
              }),
            });
          }

          return new Promise<Response>((resolve) => {
            resolvePendingRefresh = resolve;
          });
        }

        protectedCalls += 1;
        if (authHeader === 'Bearer token-v1') {
          return Promise.resolve({
            ok: false,
            status: 401,
            json: async () => ({
              success: false,
              error: { code: 'UNAUTHORIZED', message: 'Expired' },
            }),
          });
        }

        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: { item: url, token: authHeader },
          }),
        });
      })
    );

    let latestAuth!: ReturnType<typeof useAuth>;
    render(
      <AuthProvider>
        <Harness
          onReady={(ctx) => {
            latestAuth = ctx;
          }}
        />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-state')).toHaveTextContent(
        'authenticated'
      );
    });

    const initialAuthorizedRequestRef = latestAuth.authorizedRequest;
    expect(refreshCalls).toBe(1);

    // Trigger 5 simultaneous authorized requests that all receive 401 for token-v1
    let resultsPromise!: Promise<
      { success: boolean; data: { item: string; token: string } }[]
    >;
    act(() => {
      resultsPromise = Promise.all([
        latestAuth.authorizedRequest('/bookings/my'),
        latestAuth.authorizedRequest('/notifications'),
        latestAuth.authorizedRequest('/notifications/unread-count'),
        latestAuth.authorizedRequest('/dashboard/customer'),
        latestAuth.authorizedRequest('/reviews/my'),
      ]) as typeof resultsPromise;
    });

    await waitFor(() => {
      expect(refreshCalls).toBe(2);
    });

    // Release the single shared refresh response
    await act(async () => {
      resolvePendingRefresh({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: { accessToken: 'token-v2', user: sampleUser },
        }),
      } as Response);
    });

    const results = await resultsPromise;
    expect(results).toHaveLength(5);
    for (const res of results) {
      expect(res.data.token).toBe('Bearer token-v2');
    }

    // Only ONE additional refresh call (initial=1 + single-flight=1 => 2)
    expect(refreshCalls).toBe(2);
    // 5 initial 401 attempts + 5 retries = 10
    expect(protectedCalls).toBe(10);
    // Callback identity stayed stable across token rotation
    expect(latestAuth.authorizedRequest).toBe(initialAuthorizedRequestRef);
    expect(screen.getByTestId('callback-count')).toHaveTextContent('1');
  });

  it('clears session on terminal 401 refresh failure and never loops infinitely when retry returns 401', async () => {
    let refreshCalls = 0;
    let protectedCalls = 0;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/refresh')) {
          refreshCalls += 1;
          if (refreshCalls === 1) {
            return Promise.resolve({
              ok: true,
              status: 200,
              json: async () => ({
                success: true,
                data: { accessToken: 'token-v1', user: sampleUser },
              }),
            });
          }
          if (refreshCalls === 2) {
            return Promise.resolve({
              ok: true,
              status: 200,
              json: async () => ({
                success: true,
                data: { accessToken: 'token-v2', user: sampleUser },
              }),
            });
          }
          return Promise.resolve({
            ok: false,
            status: 401,
            json: async () => ({
              success: false,
              error: { code: 'REFRESH_TOKEN_EXPIRED', message: 'Expired' },
            }),
          });
        }

        protectedCalls += 1;
        return Promise.resolve({
          ok: false,
          status: 401,
          json: async () => ({
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Still unauthorized' },
          }),
        });
      })
    );

    let latestAuth!: ReturnType<typeof useAuth>;
    render(
      <AuthProvider>
        <Harness
          onReady={(ctx) => {
            latestAuth = ctx;
          }}
        />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-state')).toHaveTextContent(
        'authenticated'
      );
    });

    // Even if retry returns 401, authorizedRequest stops after 1 retry (2 total protected calls)
    await act(async () => {
      await expect(
        latestAuth.authorizedRequest('/bookings/my')
      ).rejects.toThrow();
    });
    expect(protectedCalls).toBe(2);
    expect(refreshCalls).toBe(2);

    // Next 401 triggers terminal refresh 401 -> clears session cleanly
    await act(async () => {
      await expect(
        latestAuth.authorizedRequest('/bookings/my')
      ).rejects.toThrow();
    });
    await waitFor(() => {
      expect(screen.getByTestId('auth-state')).toHaveTextContent('anonymous');
    });
    expect(refreshCalls).toBe(3);
  });

  it('VS-M01: preserves existing session on recoverable 500 refresh outage with bounded retry', async () => {
    let refreshCalls = 0;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/refresh')) {
          refreshCalls += 1;
          if (refreshCalls === 1) {
            return Promise.resolve({
              ok: true,
              status: 200,
              json: async () => ({
                success: true,
                data: { accessToken: 'token-v1', user: sampleUser },
              }),
            });
          }
          return Promise.resolve({
            ok: false,
            status: 503,
            json: async () => ({
              success: false,
              error: { code: 'INTERNAL_ERROR', message: 'Temporary DB outage' },
            }),
          });
        }

        return Promise.resolve({
          ok: false,
          status: 401,
          json: async () => ({
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Access expired' },
          }),
        });
      })
    );

    let latestAuth!: ReturnType<typeof useAuth>;
    render(
      <AuthProvider>
        <Harness
          onReady={(ctx) => {
            latestAuth = ctx;
          }}
        />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-state')).toHaveTextContent(
        'authenticated'
      );
    });

    await expect(
      latestAuth.authorizedRequest('/bookings/my')
    ).rejects.toThrow(/temporary db outage/i);

    // 1 initial boot + 1 refresh attempt + 1 bounded transient retry = 3 total refresh calls
    expect(refreshCalls).toBe(3);
    // Session MUST still be preserved on transient 503 outage
    expect(screen.getByTestId('auth-state')).toHaveTextContent('authenticated');
  });

  it('coordinates cross-tab refresh serialization via Web Locks API when available', async () => {
    let lockChain = Promise.resolve();
    const lockRequestSpy = vi.fn(
      (_name: string, callback: () => Promise<unknown>) => {
        const next = lockChain.then(() => callback());
        lockChain = next.then(
          () => undefined,
          () => undefined
        );
        return next;
      }
    );

    Object.defineProperty(navigator, 'locks', {
      value: { request: lockRequestSpy },
      configurable: true,
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: { accessToken: 'tab-token', user: sampleUser },
        }),
      })
    );

    const res = await refreshSession({ maxRetries: 0, retryDelayMs: 0 });
    expect(res.data.accessToken).toBe('tab-token');
    expect(lockRequestSpy).toHaveBeenCalledWith(
      'voltshare_auth_refresh_lock',
      expect.any(Function)
    );
  });
});
