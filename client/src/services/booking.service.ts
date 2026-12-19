import type { AuthorizedFetcher } from './dashboard.service';
import type { Booking, CreateBookingPayload } from '../types/booking';

interface BookingResponse {
  success: true;
  data: {
    booking: Booking;
  };
}

interface BookingsListResponse {
  success: true;
  data: {
    bookings: Booking[];
  };
}

export async function createBookingRequest(
  authorizedRequest: AuthorizedFetcher,
  payload: CreateBookingPayload
): Promise<Booking> {
  const res = await authorizedRequest<BookingResponse>('/bookings', {
    method: 'POST',
    body: payload,
  });
  return res.data.booking;
}

export async function fetchMyBookings(
  authorizedRequest: AuthorizedFetcher
): Promise<Booking[]> {
  const res = await authorizedRequest<BookingsListResponse>('/bookings/my', {
    method: 'GET',
  });
  return res.data.bookings;
}

export async function fetchHostBookings(
  authorizedRequest: AuthorizedFetcher
): Promise<Booking[]> {
  const res = await authorizedRequest<BookingsListResponse>('/bookings/host', {
    method: 'GET',
  });
  return res.data.bookings;
}

export async function fetchBookingById(
  authorizedRequest: AuthorizedFetcher,
  id: string
): Promise<Booking> {
  const res = await authorizedRequest<BookingResponse>(`/bookings/${id}`, {
    method: 'GET',
  });
  return res.data.booking;
}

export async function confirmBookingRequest(
  authorizedRequest: AuthorizedFetcher,
  id: string,
  hostNote?: string
): Promise<Booking> {
  const res = await authorizedRequest<BookingResponse>(
    `/bookings/${id}/confirm`,
    {
      method: 'PATCH',
      body: { hostNote },
    }
  );
  return res.data.booking;
}

export async function rejectBookingRequest(
  authorizedRequest: AuthorizedFetcher,
  id: string,
  hostNote?: string
): Promise<Booking> {
  const res = await authorizedRequest<BookingResponse>(
    `/bookings/${id}/reject`,
    {
      method: 'PATCH',
      body: { hostNote },
    }
  );
  return res.data.booking;
}

export async function cancelBookingRequest(
  authorizedRequest: AuthorizedFetcher,
  id: string,
  reason?: string
): Promise<Booking> {
  const res = await authorizedRequest<BookingResponse>(
    `/bookings/${id}/cancel`,
    {
      method: 'PATCH',
      body: { reason },
    }
  );
  return res.data.booking;
}

export async function completeBookingRequest(
  authorizedRequest: AuthorizedFetcher,
  id: string,
  hostNote?: string
): Promise<Booking> {
  const res = await authorizedRequest<BookingResponse>(
    `/bookings/${id}/complete`,
    {
      method: 'PATCH',
      body: { hostNote },
    }
  );
  return res.data.booking;
}
