import { apiRequest } from './api';
import type {
  AuthSessionResponse,
  LoginPayload,
  MeResponse,
  RegisterPayload,
} from '../types/auth';

let inFlightRefresh: Promise<AuthSessionResponse> | null = null;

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

export async function refreshSession(): Promise<AuthSessionResponse> {
  if (!inFlightRefresh) {
    inFlightRefresh = apiRequest<AuthSessionResponse>('/auth/refresh', {
      method: 'POST',
    }).finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}

export async function logoutUser(): Promise<void> {
  await apiRequest<{ success: true; message: string }>('/auth/logout', {
    method: 'POST',
  });
}

export async function fetchCurrentUser(
  accessToken: string
): Promise<MeResponse> {
  return apiRequest<MeResponse>('/auth/me', {
    method: 'GET',
    accessToken,
  });
}
