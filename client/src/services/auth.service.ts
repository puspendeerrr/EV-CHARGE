import { ApiClientError, apiRequest } from './api';
import type {
  AuthSessionResponse,
  LoginPayload,
  MeResponse,
  RegisterPayload,
} from '../types/auth';

const REFRESH_LOCK_NAME = 'voltshare_auth_refresh_lock';
const AUTH_CHANNEL_NAME = 'voltshare_auth_events';

let inFlightRefresh: Promise<AuthSessionResponse> | null = null;

export function isTerminalAuthError(error: unknown): boolean {
  return (
    error instanceof ApiClientError &&
    (error.status === 401 || error.status === 403)
  );
}

export function isRecoverableRefreshError(error: unknown): boolean {
  if (error instanceof ApiClientError) {
    return error.status >= 500 || error.status === 429;
  }
  return error instanceof Error;
}

function waitMs(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function withCrossTabRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  const locks =
    typeof navigator !== 'undefined' &&
    'locks' in navigator &&
    navigator.locks &&
    typeof navigator.locks.request === 'function'
      ? navigator.locks
      : null;

  if (!locks) {
    return task();
  }

  return locks.request(REFRESH_LOCK_NAME, async () => task());
}

async function executeRefreshRequestWithRetry(
  maxRetries = 1,
  retryDelayMs = 150
): Promise<AuthSessionResponse> {
  let attempt = 0;
  while (true) {
    try {
      return await apiRequest<AuthSessionResponse>('/auth/refresh', {
        method: 'POST',
      });
    } catch (error) {
      const canRetry =
        attempt < maxRetries &&
        error instanceof ApiClientError &&
        error.status >= 500;
      if (!canRetry) {
        throw error;
      }
      attempt += 1;
      await waitMs(retryDelayMs * attempt);
    }
  }
}

export function broadcastAuthSessionCleared(): void {
  if (typeof BroadcastChannel === 'undefined') {
    return;
  }
  try {
    const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
    channel.postMessage({ type: 'SESSION_CLEARED' });
    channel.close();
  } catch {
    // Ignore environments where BroadcastChannel is restricted
  }
}

export function subscribeToAuthEvents(
  onSessionCleared: () => void
): () => void {
  if (typeof BroadcastChannel === 'undefined') {
    return () => undefined;
  }
  try {
    const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
    const handler = (event: MessageEvent<{ type?: string }>) => {
      if (event.data?.type === 'SESSION_CLEARED') {
        onSessionCleared();
      }
    };
    channel.addEventListener('message', handler);
    return () => {
      channel.removeEventListener('message', handler);
      channel.close();
    };
  } catch {
    return () => undefined;
  }
}

export async function registerUser(
  payload: RegisterPayload
): Promise<AuthSessionResponse> {
  return apiRequest<AuthSessionResponse>('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export async function loginUser(
  payload: LoginPayload
): Promise<AuthSessionResponse> {
  return apiRequest<AuthSessionResponse>('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export async function refreshSession(options?: {
  maxRetries?: number;
  retryDelayMs?: number;
}): Promise<AuthSessionResponse> {
  if (!inFlightRefresh) {
    const maxRetries = options?.maxRetries ?? 1;
    const retryDelayMs = options?.retryDelayMs ?? 150;
    inFlightRefresh = withCrossTabRefreshLock(() =>
      executeRefreshRequestWithRetry(maxRetries, retryDelayMs)
    ).finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}

export async function logoutUser(): Promise<void> {
  try {
    await apiRequest<{ success: true; message: string }>('/auth/logout', {
      method: 'POST',
    });
  } finally {
    broadcastAuthSessionCleared();
  }
}

export async function fetchCurrentUser(
  accessToken: string
): Promise<MeResponse> {
  return apiRequest<MeResponse>('/auth/me', {
    method: 'GET',
    accessToken,
  });
}
