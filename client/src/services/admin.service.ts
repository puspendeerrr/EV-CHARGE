import type { AuthorizedFetcher } from './dashboard.service';
import type {
  AdminActionType,
  AdminActivityLogItem,
  AdminChargerDetailsData,
  AdminChargerSummary,
  AdminDashboardData,
  AdminHostDetailsData,
  AdminHostSummary,
  AdminPagination,
  AdminReviewItem,
  AdminSafeUser,
  AdminTargetType,
  AdminUserDetailsData,
} from '../types/admin';
import type { Booking, BookingStatus } from '../types/booking';
import type { ConnectorType } from '../types/charger';

function buildQuery(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      sp.set(key, String(value));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchAdminDashboard(
  authorizedRequest: AuthorizedFetcher
): Promise<AdminDashboardData> {
  const res = await authorizedRequest<{
    success: true;
    data: AdminDashboardData;
  }>('/admin/dashboard', { method: 'GET' });
  return res.data;
}

export async function fetchAdminUsers(
  authorizedRequest: AuthorizedFetcher,
  params: {
    search?: string;
    role?: string;
    status?: string;
    registeredFrom?: string;
    registeredTo?: string;
    page?: number;
    limit?: number;
  }
): Promise<{ users: AdminSafeUser[]; pagination: AdminPagination }> {
  const res = await authorizedRequest<{
    success: true;
    data: { users: AdminSafeUser[]; pagination: AdminPagination };
  }>(`/admin/users${buildQuery(params)}`, { method: 'GET' });
  return res.data;
}

export async function fetchAdminUserDetails(
  authorizedRequest: AuthorizedFetcher,
  userId: string
): Promise<AdminUserDetailsData> {
  const res = await authorizedRequest<{
    success: true;
    data: AdminUserDetailsData;
  }>(`/admin/users/${userId}`, { method: 'GET' });
  return res.data;
}

export async function suspendAdminUser(
  authorizedRequest: AuthorizedFetcher,
  userId: string,
  reason: string
): Promise<AdminSafeUser> {
  const res = await authorizedRequest<{
    success: true;
    data: { user: AdminSafeUser };
  }>(`/admin/users/${userId}/suspend`, {
    method: 'PATCH',
    body: { reason },
  });
  return res.data.user;
}

export async function reactivateAdminUser(
  authorizedRequest: AuthorizedFetcher,
  userId: string,
  reason?: string
): Promise<AdminSafeUser> {
  const res = await authorizedRequest<{
    success: true;
    data: { user: AdminSafeUser };
  }>(`/admin/users/${userId}/activate`, {
    method: 'PATCH',
    body: reason ? { reason } : {},
  });
  return res.data.user;
}

export async function fetchAdminHosts(
  authorizedRequest: AuthorizedFetcher,
  params: { search?: string; status?: string; page?: number; limit?: number }
): Promise<{ hosts: AdminHostSummary[]; pagination: AdminPagination }> {
  const res = await authorizedRequest<{
    success: true;
    data: { hosts: AdminHostSummary[]; pagination: AdminPagination };
  }>(`/admin/hosts${buildQuery(params)}`, { method: 'GET' });
  return res.data;
}

export async function fetchAdminHostDetails(
  authorizedRequest: AuthorizedFetcher,
  hostId: string
): Promise<AdminHostDetailsData> {
  const res = await authorizedRequest<{
    success: true;
    data: AdminHostDetailsData;
  }>(`/admin/hosts/${hostId}`, { method: 'GET' });
  return res.data;
}

export async function suspendAdminHost(
  authorizedRequest: AuthorizedFetcher,
  hostId: string,
  reason: string
): Promise<AdminSafeUser> {
  const res = await authorizedRequest<{
    success: true;
    data: { user: AdminSafeUser };
  }>(`/admin/hosts/${hostId}/suspend`, {
    method: 'PATCH',
    body: { reason },
  });
  return res.data.user;
}

export async function reactivateAdminHost(
  authorizedRequest: AuthorizedFetcher,
  hostId: string,
  reason?: string
): Promise<AdminSafeUser> {
  const res = await authorizedRequest<{
    success: true;
    data: { user: AdminSafeUser };
  }>(`/admin/hosts/${hostId}/activate`, {
    method: 'PATCH',
    body: reason ? { reason } : {},
  });
  return res.data.user;
}

export async function fetchAdminChargers(
  authorizedRequest: AuthorizedFetcher,
  params: {
    search?: string;
    connectorType?: ConnectorType | '';
    availability?: string;
    page?: number;
    limit?: number;
  }
): Promise<{ chargers: AdminChargerSummary[]; pagination: AdminPagination }> {
  const res = await authorizedRequest<{
    success: true;
    data: { chargers: AdminChargerSummary[]; pagination: AdminPagination };
  }>(`/admin/chargers${buildQuery(params)}`, { method: 'GET' });
  return res.data;
}

export async function fetchAdminChargerDetails(
  authorizedRequest: AuthorizedFetcher,
  chargerId: string
): Promise<AdminChargerDetailsData> {
  const res = await authorizedRequest<{
    success: true;
    data: AdminChargerDetailsData;
  }>(`/admin/chargers/${chargerId}`, { method: 'GET' });
  return res.data;
}

export async function moderateAdminCharger(
  authorizedRequest: AuthorizedFetcher,
  chargerId: string,
  payload: { action: 'HIDE' | 'RESTORE'; reason: string }
): Promise<{
  id: string;
  isModeratedHidden: boolean;
  moderationReason: string | null;
}> {
  const res = await authorizedRequest<{
    success: true;
    data: {
      charger: {
        id: string;
        isModeratedHidden: boolean;
        moderationReason: string | null;
      };
    };
  }>(`/admin/chargers/${chargerId}/moderate`, {
    method: 'PATCH',
    body: payload,
  });
  return res.data.charger;
}

export async function fetchAdminBookings(
  authorizedRequest: AuthorizedFetcher,
  params: {
    search?: string;
    status?: BookingStatus | '';
    bookingDate?: string;
    page?: number;
    limit?: number;
  }
): Promise<{ bookings: Booking[]; pagination: AdminPagination }> {
  const res = await authorizedRequest<{
    success: true;
    data: { bookings: Booking[]; pagination: AdminPagination };
  }>(`/admin/bookings${buildQuery(params)}`, { method: 'GET' });
  return res.data;
}

export async function fetchAdminBookingDetails(
  authorizedRequest: AuthorizedFetcher,
  bookingId: string
): Promise<Booking> {
  const res = await authorizedRequest<{
    success: true;
    data: { booking: Booking };
  }>(`/admin/bookings/${bookingId}`, { method: 'GET' });
  return res.data.booking;
}

export async function fetchAdminReviews(
  authorizedRequest: AuthorizedFetcher,
  params: {
    search?: string;
    rating?: number | '';
    moderation?: string;
    page?: number;
    limit?: number;
  }
): Promise<{ reviews: AdminReviewItem[]; pagination: AdminPagination }> {
  const res = await authorizedRequest<{
    success: true;
    data: { reviews: AdminReviewItem[]; pagination: AdminPagination };
  }>(`/admin/reviews${buildQuery(params)}`, { method: 'GET' });
  return res.data;
}

export async function moderateAdminReview(
  authorizedRequest: AuthorizedFetcher,
  reviewId: string,
  payload: { action: 'HIDE' | 'RESTORE'; reason: string }
): Promise<{
  id: string;
  isHidden: boolean;
  moderationReason: string | null;
}> {
  const res = await authorizedRequest<{
    success: true;
    data: {
      review: {
        id: string;
        isHidden: boolean;
        moderationReason: string | null;
      };
    };
  }>(`/admin/reviews/${reviewId}/moderate`, {
    method: 'PATCH',
    body: payload,
  });
  return res.data.review;
}

export async function fetchAdminActivityLogs(
  authorizedRequest: AuthorizedFetcher,
  params: {
    actionType?: AdminActionType | '';
    targetType?: AdminTargetType | '';
    page?: number;
    limit?: number;
  }
): Promise<{ logs: AdminActivityLogItem[]; pagination: AdminPagination }> {
  const res = await authorizedRequest<{
    success: true;
    data: { logs: AdminActivityLogItem[]; pagination: AdminPagination };
  }>(`/admin/activity${buildQuery(params)}`, { method: 'GET' });
  return res.data;
}
