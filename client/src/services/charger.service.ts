import { apiRequest } from './api';
import type { AuthorizedFetcher } from './dashboard.service';
import type {
  Charger,
  ChargerPagination,
  ChargerSearchParams,
  CreateChargerPayload,
  PublicChargersResult,
  UpdateChargerPayload,
} from '../types/charger';

interface ChargersListResponse {
  success: true;
  data: {
    chargers: Charger[];
    pagination?: ChargerPagination;
  };
}

interface ChargerDetailResponse {
  success: true;
  data: {
    charger: Charger;
  };
}

function buildChargerQueryString(params?: ChargerSearchParams): string {
  if (!params) return '';

  const searchParams = new URLSearchParams();
  const entries: [string, string | number | undefined][] = [
    ['search', params.search?.trim() || undefined],
    ['city', params.city?.trim() || undefined],
    ['state', params.state?.trim() || undefined],
    ['pinCode', params.pinCode?.trim() || undefined],
    ['connectorType', params.connectorType],
    ['pricingType', params.pricingType],
    ['minPrice', params.minPrice],
    ['maxPrice', params.maxPrice],
    ['minPower', params.minPower],
    ['maxPower', params.maxPower],
    ['sortBy', params.sortBy],
    ['sortOrder', params.sortOrder],
    ['page', params.page],
    ['limit', params.limit],
  ];

  for (const [key, value] of entries) {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value));
    }
  }

  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchPublicChargers(
  params?: ChargerSearchParams
): Promise<PublicChargersResult> {
  const qs = buildChargerQueryString(params);
  const res = await apiRequest<ChargersListResponse>(`/chargers${qs}`, {
    method: 'GET',
  });

  const chargers = res.data.chargers;
  const pagination: ChargerPagination = res.data.pagination ?? {
    total: chargers.length,
    page: params?.page ?? 1,
    limit: params?.limit ?? 12,
    totalPages: chargers.length > 0 ? 1 : 0,
  };

  return { chargers, pagination };
}

export async function fetchPublicChargerById(id: string): Promise<Charger> {
  const res = await apiRequest<ChargerDetailResponse>(`/chargers/${id}`, {
    method: 'GET',
  });
  return res.data.charger;
}

export async function fetchHostChargers(
  authorizedRequest: AuthorizedFetcher
): Promise<Charger[]> {
  const res = await authorizedRequest<ChargersListResponse>('/host/chargers', {
    method: 'GET',
  });
  return res.data.chargers;
}

export async function createChargerListing(
  authorizedRequest: AuthorizedFetcher,
  payload: CreateChargerPayload
): Promise<Charger> {
  const res = await authorizedRequest<ChargerDetailResponse>('/chargers', {
    method: 'POST',
    body: payload,
  });
  return res.data.charger;
}

export async function updateChargerListing(
  authorizedRequest: AuthorizedFetcher,
  id: string,
  payload: UpdateChargerPayload
): Promise<Charger> {
  const res = await authorizedRequest<ChargerDetailResponse>(
    `/chargers/${id}`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
  return res.data.charger;
}

export async function deleteChargerListing(
  authorizedRequest: AuthorizedFetcher,
  id: string
): Promise<void> {
  await authorizedRequest<{ success: true; message: string }>(
    `/chargers/${id}`,
    {
      method: 'DELETE',
    }
  );
}
