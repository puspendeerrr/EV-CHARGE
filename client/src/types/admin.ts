import type { UserRole } from './auth';
import type { Booking, BookingStatus } from './booking';
import type { ConnectorType, PricingType } from './charger';
import type { RatingSummary } from './review';

export interface AdminPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface AdminSafeUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isHostOnboarded: boolean;
  isEmailVerified: boolean;
  isActive: boolean;
  isSuspended: boolean;
  suspendedReason: string | null;
  suspendedAt: string | null;
  createdAt: string;
  _count?: {
    customerBookings: number;
    hostBookings: number;
    customerReviews: number;
  };
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalCustomers: number;
  totalHosts: number;
  suspendedUsers: number;
  totalChargers: number;
  availableChargers: number;
  unavailableChargers: number;
  moderatedHiddenChargers: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  rejectedBookings: number;
  totalReviews: number;
  hiddenReviews: number;
}

export interface AdminDashboardData {
  stats: AdminDashboardStats;
  recentRegistrations: AdminSafeUser[];
  recentBookings: Booking[];
  recentChargers: Array<{
    id: string;
    title: string;
    city: string;
    state: string;
    connectorType: ConnectorType;
    chargerPowerKw: number;
    pricingType: PricingType;
    price: number;
    isAvailable: boolean;
    isModeratedHidden: boolean;
    hostName: string;
    createdAt: string;
  }>;
  recentReviews: Array<{
    id: string;
    bookingId: string;
    chargerId: string | null;
    chargerTitle: string;
    rating: number;
    comment: string | null;
    isHidden: boolean;
    reviewerName: string;
    hostName: string;
    createdAt: string;
  }>;
}

export interface AdminUserDetailsData {
  user: AdminSafeUser;
  hostProfile: {
    id: string;
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    pinCode: string;
    termsAcceptedAt: string;
  } | null;
  chargers: Array<{
    id: string;
    title: string;
    city: string;
    state: string;
    connectorType: ConnectorType;
    chargerPowerKw: number;
    pricingType: PricingType;
    price: number;
    isAvailable: boolean;
    isModeratedHidden: boolean;
    moderationReason: string | null;
    createdAt: string;
  }>;
  bookings: Booking[];
}

export interface AdminHostSummary {
  hostProfileId: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  pinCode: string;
  isHostOnboarded: boolean;
  isActive: boolean;
  isSuspended: boolean;
  suspendedReason: string | null;
  chargersCount: number;
  bookingsCount: number;
  reviewsCount: number;
  createdAt: string;
}

export interface AdminHostDetailsData {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: UserRole;
    isHostOnboarded: boolean;
    isActive: boolean;
    isSuspended: boolean;
    suspendedReason: string | null;
    suspendedAt: string | null;
  };
  hostProfile: {
    id: string;
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    pinCode: string;
    acceptedTerms: boolean;
    termsAcceptedAt: string;
  };
  chargers: Array<{
    id: string;
    title: string;
    city: string;
    state: string;
    pinCode: string;
    connectorType: ConnectorType;
    chargerPowerKw: number;
    pricingType: PricingType;
    price: number;
    isAvailable: boolean;
    isModeratedHidden: boolean;
    moderationReason: string | null;
    createdAt: string;
  }>;
  bookings: Booking[];
  ratingSummary: RatingSummary;
  reviews: Array<{
    id: string;
    chargerId: string | null;
    chargerTitle: string;
    rating: number;
    comment: string | null;
    isHidden: boolean;
    moderationReason: string | null;
    reviewerName: string;
    createdAt: string;
  }>;
}

export interface AdminChargerSummary {
  id: string;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number | null;
  longitude: number | null;
  connectorType: ConnectorType;
  chargerPowerKw: number;
  pricingType: PricingType;
  price: number;
  isAvailable: boolean;
  isModeratedHidden: boolean;
  moderationReason: string | null;
  moderatedAt: string | null;
  hostProfileId: string;
  hostUserId: string;
  hostName: string;
  hostEmail: string;
  hostSuspended: boolean;
  bookingsCount: number;
  reviewsCount: number;
  createdAt: string;
}

export interface AdminChargerDetailsData {
  charger: {
    id: string;
    title: string;
    description: string;
    address: string;
    city: string;
    state: string;
    pinCode: string;
    latitude: number | null;
    longitude: number | null;
    connectorType: ConnectorType;
    chargerPowerKw: number;
    pricingType: PricingType;
    price: number;
    isAvailable: boolean;
    isModeratedHidden: boolean;
    moderationReason: string | null;
    moderatedAt: string | null;
    createdAt: string;
  };
  host: {
    hostProfileId: string;
    userId: string;
    fullName: string;
    phone: string;
    email: string;
    city: string;
    state: string;
    isSuspended: boolean;
  };
  bookings: Booking[];
  reviews: Array<{
    id: string;
    rating: number;
    comment: string | null;
    isHidden: boolean;
    moderationReason: string | null;
    reviewerName: string;
    createdAt: string;
  }>;
}

export interface AdminReviewItem {
  id: string;
  bookingId: string;
  bookingNumber: string;
  bookingDate: string;
  chargerId: string | null;
  chargerTitle: string;
  rating: number;
  comment: string | null;
  isHidden: boolean;
  moderationReason: string | null;
  moderatedAt: string | null;
  customer: { id: string; name: string; email: string };
  host: { id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
}

export type AdminActionType =
  | 'USER_SUSPENDED'
  | 'USER_REACTIVATED'
  | 'HOST_SUSPENDED'
  | 'HOST_REACTIVATED'
  | 'CHARGER_HIDDEN'
  | 'CHARGER_REACTIVATED'
  | 'REVIEW_HIDDEN'
  | 'REVIEW_RESTORED';

export type AdminTargetType = 'USER' | 'HOST' | 'CHARGER' | 'REVIEW';

export interface AdminActivityLogItem {
  id: string;
  adminId: string;
  actionType: AdminActionType;
  targetType: AdminTargetType;
  targetId: string;
  reason: string;
  createdAt: string;
  admin: {
    id: string;
    name: string;
    email: string;
  };
}

export type AdminBookingsStatusFilter = BookingStatus | '';
