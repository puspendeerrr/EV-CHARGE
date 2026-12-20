import type { ConnectorType, PricingType } from './charger';

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface BookingParticipant {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  customerId: string;
  hostId: string;
  chargerId: string | null;
  chargerTitle: string;
  chargerAddress: string | null;
  isExactAddressVisible?: boolean;
  chargerCity: string;
  chargerState: string;
  chargerPinCode: string;
  connectorType: ConnectorType;
  chargerPowerKw: number;
  bookingDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  pricingType: PricingType;
  unitPrice: number;
  estimatedEnergyKwh: number | null;
  totalAmount: number;
  isEstimatedPricing: boolean;
  status: BookingStatus;
  customerNote: string | null;
  hostNote: string | null;
  cancelledBy: string | null;
  hasReview?: boolean;
  reviewId?: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: BookingParticipant;
  host?: BookingParticipant;
}

export interface CreateBookingPayload {
  chargerId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  estimatedEnergyKwh?: number;
  customerNote?: string;
}
