import type { AuthUser } from './auth';
import type { Booking } from './booking';
import type { Charger } from './charger';
import type { PublicReview, RatingSummary } from './review';

export interface HostProfile {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  acceptedTerms: boolean;
  termsAcceptedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface HostOnboardingPayload {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  acceptedTerms: true;
}

export interface CustomerDashboardResponse {
  success: true;
  data: {
    user: AuthUser;
    hostProfile: HostProfile | null;
    summary: {
      upcomingBookingsCount: number;
      savedChargersCount: number;
    };
    bookings: Booking[];
    savedChargers: [];
  };
}

export interface HostOnboardingResponse {
  success: true;
  data: {
    user: AuthUser;
    hostProfile: HostProfile;
  };
}

export interface HostProfileResponse {
  success: true;
  data: {
    hostProfile: HostProfile;
  };
}

export interface HostDashboardResponse {
  success: true;
  data: {
    user: AuthUser;
    hostProfile: HostProfile;
    stats: {
      totalChargers: number;
      pendingBookingRequests: number;
      totalEarningsInr: number;
    };
    chargers: Charger[];
    bookingRequests: Booking[];
    earningsHistory: [];
    ratingSummary?: RatingSummary;
    recentReviews?: PublicReview[];
  };
}
