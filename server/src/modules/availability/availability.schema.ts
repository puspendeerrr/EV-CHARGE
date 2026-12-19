import { DayOfWeek } from '@prisma/client';
import { z } from 'zod';

export const AVAILABILITY_TIMEZONE = 'Asia/Kolkata';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  DayOfWeek.MONDAY,
  DayOfWeek.TUESDAY,
  DayOfWeek.WEDNESDAY,
  DayOfWeek.THURSDAY,
  DayOfWeek.FRIDAY,
  DayOfWeek.SATURDAY,
  DayOfWeek.SUNDAY,
];

const TIME_24H_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const DATE_YMD_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function timeToMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

export function isValidCalendarDate(dateStr: string): boolean {
  const match = DATE_YMD_REGEX.exec(dateStr);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

export const timeStringSchema = z
  .string({ error: 'Time is required' })
  .trim()
  .regex(TIME_24H_REGEX, 'Time must be in 24-hour HH:MM format');

export const dateStringSchema = z
  .string({ error: 'Date is required' })
  .trim()
  .refine(
    isValidCalendarDate,
    'Date must be a valid calendar date in YYYY-MM-DD format'
  );

export const timeSlotSchema = z
  .object({
    startTime: timeStringSchema,
    endTime: timeStringSchema,
  })
  .refine((slot) => timeToMinutes(slot.endTime) > timeToMinutes(slot.startTime), {
    message: 'Closing time must be later than opening time',
    path: ['endTime'],
  });

export interface TimeSlotInput {
  startTime: string;
  endTime: string;
}

export function hasOverlappingSlots(slots: TimeSlotInput[]): boolean {
  if (slots.length <= 1) return false;
  const sorted = [...slots].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );
  for (let i = 1; i < sorted.length; i += 1) {
    if (
      timeToMinutes(sorted[i].startTime) <
      timeToMinutes(sorted[i - 1].endTime)
    ) {
      return true;
    }
  }
  return false;
}

export const weeklyDayInputSchema = z
  .object({
    dayOfWeek: z.enum([
      DayOfWeek.MONDAY,
      DayOfWeek.TUESDAY,
      DayOfWeek.WEDNESDAY,
      DayOfWeek.THURSDAY,
      DayOfWeek.FRIDAY,
      DayOfWeek.SATURDAY,
      DayOfWeek.SUNDAY,
    ]),
    isEnabled: z.boolean(),
    slots: z.array(timeSlotSchema).max(12, 'At most 12 slots per day'),
  })
  .superRefine((day, ctx) => {
    if (day.isEnabled && day.slots.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['slots'],
        message: 'Enabled days must include at least one time slot',
      });
    }
    if (hasOverlappingSlots(day.slots)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['slots'],
        message: `Time slots on ${day.dayOfWeek} must not overlap`,
      });
    }
  });

export const putWeeklyAvailabilitySchema = z.object({
  weeklySchedule: z
    .array(weeklyDayInputSchema)
    .min(1, 'At least one day schedule is required')
    .max(7, 'Weekly schedule can contain at most 7 days')
    .refine(
      (days) => new Set(days.map((d) => d.dayOfWeek)).size === days.length,
      'Duplicate days are not allowed in weekly schedule'
    ),
});

export const createAvailabilityExceptionSchema = z
  .object({
    date: dateStringSchema,
    isAvailable: z.boolean(),
    reason: z
      .string()
      .trim()
      .max(200, 'Reason must be at most 200 characters')
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    slots: z.array(timeSlotSchema).max(12).optional().default([]),
  })
  .superRefine((data, ctx) => {
    if (!data.isAvailable && data.slots.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['slots'],
        message: 'Blocked dates cannot include open time slots',
      });
    }
    if (data.isAvailable && data.slots.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['slots'],
        message: 'Custom date availability requires at least one time slot',
      });
    }
    if (hasOverlappingSlots(data.slots)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['slots'],
        message: 'Custom date time slots must not overlap',
      });
    }
  });

export const exceptionParamsSchema = z.object({
  id: z.string().uuid('Invalid charger ID format'),
  exceptionId: z.string().uuid('Invalid exception ID format'),
});

export const availabilityQuerySchema = z.object({
  date: dateStringSchema.optional(),
});

export type PutWeeklyAvailabilityInput = z.infer<
  typeof putWeeklyAvailabilitySchema
>;
export type CreateAvailabilityExceptionInput = z.infer<
  typeof createAvailabilityExceptionSchema
>;
