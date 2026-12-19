export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  MONDAY: 'Monday',
  TUESDAY: 'Tuesday',
  WEDNESDAY: 'Wednesday',
  THURSDAY: 'Thursday',
  FRIDAY: 'Friday',
  SATURDAY: 'Saturday',
  SUNDAY: 'Sunday',
};

export interface AvailabilitySlot {
  id?: string;
  startTime: string;
  endTime: string;
}

export interface WeeklyDaySchedule {
  dayOfWeek: DayOfWeek;
  isEnabled: boolean;
  slots: AvailabilitySlot[];
}

export interface AvailabilityException {
  id: string;
  date: string;
  isAvailable: boolean;
  reason: string | null;
  slots: AvailabilitySlot[];
}

export interface EffectiveDateSchedule {
  date: string;
  dayOfWeek: DayOfWeek;
  timezone: string;
  source: 'EXCEPTION' | 'WEEKLY';
  isAvailable: boolean;
  reason: string | null;
  slots: AvailabilitySlot[];
}

export interface ChargerAvailabilityData {
  chargerId: string;
  chargerIsAvailable: boolean;
  timezone: string;
  weeklySchedule: WeeklyDaySchedule[];
  exceptions: AvailabilityException[];
  effectiveSchedule: EffectiveDateSchedule;
}

export interface SaveWeeklyAvailabilityPayload {
  weeklySchedule: {
    dayOfWeek: DayOfWeek;
    isEnabled: boolean;
    slots: { startTime: string; endTime: string }[];
  }[];
}

export interface CreateAvailabilityExceptionPayload {
  date: string;
  isAvailable: boolean;
  reason?: string;
  slots?: { startTime: string; endTime: string }[];
}
