import type {
  AvailabilitySlot,
  DayOfWeek,
  WeeklyDaySchedule,
} from '../types/availability';

const TIME_24H_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const DATE_YMD_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function timeToMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

export function isValidTime24h(hhmm: string): boolean {
  return TIME_24H_REGEX.test(hhmm);
}

export function isValidYmdDate(dateStr: string): boolean {
  const match = DATE_YMD_REGEX.exec(dateStr);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

export function validateSlotsList(
  slots: AvailabilitySlot[],
  requireNonEmpty: boolean
): string | null {
  if (requireNonEmpty && slots.length === 0) {
    return 'Add at least one time slot or disable this day';
  }

  for (const slot of slots) {
    if (!isValidTime24h(slot.startTime) || !isValidTime24h(slot.endTime)) {
      return 'Use valid 24-hour HH:MM times';
    }
    if (timeToMinutes(slot.endTime) <= timeToMinutes(slot.startTime)) {
      return 'Closing time must be later than opening time';
    }
  }

  const sorted = [...slots].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );
  for (let i = 1; i < sorted.length; i += 1) {
    if (
      timeToMinutes(sorted[i].startTime) <
      timeToMinutes(sorted[i - 1].endTime)
    ) {
      return 'Time slots must not overlap';
    }
  }

  return null;
}

export function validateWeeklySchedule(
  schedule: WeeklyDaySchedule[]
): Partial<Record<DayOfWeek, string>> {
  const errors: Partial<Record<DayOfWeek, string>> = {};

  for (const day of schedule) {
    if (!day.isEnabled && day.slots.length === 0) {
      continue;
    }
    const slotError = validateSlotsList(day.slots, day.isEnabled);
    if (slotError) {
      errors[day.dayOfWeek] = slotError;
    }
  }

  return errors;
}

export interface ExceptionFormValues {
  date: string;
  isAvailable: boolean;
  reason: string;
  slots: AvailabilitySlot[];
}

export interface ExceptionFormErrors {
  date?: string;
  slots?: string;
}

export function validateExceptionForm(
  values: ExceptionFormValues
): ExceptionFormErrors {
  const errors: ExceptionFormErrors = {};

  if (!isValidYmdDate(values.date.trim())) {
    errors.date = 'Select a valid date (YYYY-MM-DD)';
  }

  if (values.isAvailable) {
    const slotError = validateSlotsList(values.slots, true);
    if (slotError) {
      errors.slots = slotError;
    }
  }

  return errors;
}
