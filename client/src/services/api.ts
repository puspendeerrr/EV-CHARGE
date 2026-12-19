import type { ApiErrorResponse, HealthResponse } from '../types/api';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, string[] | undefined>;

  constructor(
    message: string,
    status: number,
    code = 'REQUEST_FAILED',
    details?: Record<string, string[] | undefined>
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  accessToken?: string | null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, accessToken, headers, ...rest } = options;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (accessToken) {
    requestHeaders.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = (await response.json().catch(() => null)) as
    | (T & Partial<ApiErrorResponse>)
    | null;

  if (!response.ok) {
    const errorInfo = data?.error;
    throw new ApiClientError(
      errorInfo?.message || `Request failed with status ${response.status}`,
      response.status,
      errorInfo?.code || 'REQUEST_FAILED',
      errorInfo?.details
    );
  }

  return data as T;
}

export async function fetchHealthStatus(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`, {
    credentials: 'include',
  });
  const data = (await response.json()) as HealthResponse;
  return data;
}
