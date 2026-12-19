import { apiRequest } from './api';
import type { AuthorizedFetcher } from './dashboard.service';
import type {
  AvailabilityException,
  ChargerAvailabilityData,
  CreateAvailabilityExceptionPayload,
  SaveWeeklyAvailabilityPayload,
} from '../types/availability';

interface AvailabilityResponse {
  success: true;
  data: ChargerAvailabilityData;
}

interface ExceptionResponse {
  success: true;
  data: {
    exception: AvailabilityException;
  };
}

export async function fetchChargerAvailability(
  chargerId: string,
  date?: string
): Promise<ChargerAvailabilityData> {
  const qs = date ? `?date=${encodeURIComponent(date)}` : '';
  const res = await apiRequest<AvailabilityResponse>(
    `/chargers/${chargerId}/availability${qs}`,
    { method: 'GET' }
  );
  return res.data;
}

export async function saveWeeklyAvailability(
  authorizedRequest: AuthorizedFetcher,
  chargerId: string,
  payload: SaveWeeklyAvailabilityPayload
): Promise<ChargerAvailabilityData> {
  const res = await authorizedRequest<AvailabilityResponse>(
    `/chargers/${chargerId}/availability`,
    {
      method: 'PUT',
      body: payload,
    }
  );
  return res.data;
}

export async function createAvailabilityException(
  authorizedRequest: AuthorizedFetcher,
  chargerId: string,
  payload: CreateAvailabilityExceptionPayload
): Promise<AvailabilityException> {
  const res = await authorizedRequest<ExceptionResponse>(
    `/chargers/${chargerId}/availability/exceptions`,
    {
      method: 'POST',
      body: payload,
    }
  );
  return res.data.exception;
}

export async function deleteAvailabilityException(
  authorizedRequest: AuthorizedFetcher,
  chargerId: string,
  exceptionId: string
): Promise<void> {
  await authorizedRequest<{ success: true; message: string }>(
    `/chargers/${chargerId}/availability/exceptions/${exceptionId}`,
    { method: 'DELETE' }
  );
}
