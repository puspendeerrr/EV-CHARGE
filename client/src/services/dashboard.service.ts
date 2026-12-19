import type {
  CustomerDashboardResponse,
  HostDashboardResponse,
  HostOnboardingPayload,
  HostOnboardingResponse,
  HostProfileResponse,
} from '../types/dashboard';

export type AuthorizedFetcher = <T>(
  path: string,
  options?: { method?: string; body?: unknown }
) => Promise<T>;

export async function fetchCustomerDashboard(
  authorizedRequest: AuthorizedFetcher
): Promise<CustomerDashboardResponse['data']> {
  const res = await authorizedRequest<CustomerDashboardResponse>(
    '/dashboard/customer',
    { method: 'GET' }
  );
  return res.data;
}

export async function submitHostOnboarding(
  authorizedRequest: AuthorizedFetcher,
  payload: HostOnboardingPayload
): Promise<HostOnboardingResponse['data']> {
  const res = await authorizedRequest<HostOnboardingResponse>(
    '/host/onboarding',
    {
      method: 'POST',
      body: payload,
    }
  );
  return res.data;
}

export async function fetchHostProfile(
  authorizedRequest: AuthorizedFetcher
): Promise<HostProfileResponse['data']['hostProfile']> {
  const res = await authorizedRequest<HostProfileResponse>('/host/profile', {
    method: 'GET',
  });
  return res.data.hostProfile;
}

export async function fetchHostDashboard(
  authorizedRequest: AuthorizedFetcher
): Promise<HostDashboardResponse['data']> {
  const res = await authorizedRequest<HostDashboardResponse>(
    '/host/dashboard',
    { method: 'GET' }
  );
  return res.data;
}
