import type { BookingStatus } from '../types/booking';
import type { PricingType } from '../types/charger';
import type { ValidationErrors } from './authValidation';
import {
  isValidTime24h,
  isValidYmdDate,
  timeToMinutes,
} from './availabilityValidation';

export interface BookingFormValues {
  bookingDate: string;
  startTime: string;
  endTime: string;
  estimatedEnergyKwh: string;
  customerNote: string;
}

export interface BookingEstimate {
  durationMinutes: number;
  durationHours: number;
  totalAmount: number | null;
}

export function getTodayIstDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function calculateBookingEstimate(params: {
  pricingType: PricingType;
  unitPrice: number;
  startTime: string;
  endTime: string;
  estimatedEnergyKwh: string;
}): BookingEstimate {
  if (!isValidTime24h(params.startTime) || !isValidTime24h(params.endTime)) {
    return { durationMinutes: 0, durationHours: 0, totalAmount: null };
  }

  const startMins = timeToMinutes(params.startTime);
  const endMins = timeToMinutes(params.endTime);
  if (endMins <= startMins) {
    return { durationMinutes: 0, durationHours: 0, totalAmount: null };
  }

  const durationMinutes = endMins - startMins;
  const durationHours = durationMinutes / 60;

  if (params.pricingType === 'PER_HOUR') {
    return {
      durationMinutes,
      durationHours,
      totalAmount: Number((durationHours * params.unitPrice).toFixed(2)),
    };
  }

  const kwh = Number(params.estimatedEnergyKwh);
  if (!params.estimatedEnergyKwh.trim() || !Number.isFinite(kwh) || kwh <= 0) {
    return { durationMinutes, durationHours, totalAmount: null };
  }

  return {
    durationMinutes,
    durationHours,
    totalAmount: Number((kwh * params.unitPrice).toFixed(2)),
  };
}

export function validateBookingForm(
  values: BookingFormValues,
  pricingType: PricingType
): ValidationErrors<keyof BookingFormValues> {
  const errors: ValidationErrors<keyof BookingFormValues> = {};

  if (!isValidYmdDate(values.bookingDate.trim())) {
    errors.bookingDate = 'Please select a valid booking date';
  }

  if (!isValidTime24h(values.startTime)) {
    errors.startTime = 'Enter a valid 24-hour start time';
  }

  if (!isValidTime24h(values.endTime)) {
    errors.endTime = 'Enter a valid 24-hour end time';
  } else if (
    isValidTime24h(values.startTime) &&
    timeToMinutes(values.endTime) <= timeToMinutes(values.startTime)
  ) {
    errors.endTime = 'End time must be later than start time';
  }

  if (pricingType === 'PER_KWH') {
    const kwh = Number(values.estimatedEnergyKwh);
    if (
      !values.estimatedEnergyKwh.trim() ||
      !Number.isFinite(kwh) ||
      kwh <= 0
    ) {
      errors.estimatedEnergyKwh =
        'Enter a positive estimated energy amount in kWh';
    } else if (kwh > 500) {
      errors.estimatedEnergyKwh = 'Estimated energy must be at most 500 kWh';
    }
  }

  if (values.customerNote.trim().length > 500) {
    errors.customerNote = 'Note must be at most 500 characters';
  }

  return errors;
}

export function formatBookingStatusLabel(status: BookingStatus): string {
  switch (status) {
    case 'PENDING':
      return 'Pending Host Approval';
    case 'CONFIRMED':
      return 'Confirmed';
    case 'REJECTED':
      return 'Rejected';
    case 'CANCELLED':
      return 'Cancelled';
    case 'COMPLETED':
      return 'Completed';
    default:
      return status;
  }
}

export function getBookingStatusBadgeVariant(
  status: BookingStatus
): 'neutral' | 'success' | 'warning' | 'error' {
  switch (status) {
    case 'CONFIRMED':
    case 'COMPLETED':
      return 'success';
    case 'PENDING':
      return 'warning';
    case 'REJECTED':
    case 'CANCELLED':
      return 'error';
    default:
      return 'neutral';
  }
}

export function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} hr${hrs === 1 ? '' : 's'}`;
  return `${hrs} hr ${mins} min`;
}
