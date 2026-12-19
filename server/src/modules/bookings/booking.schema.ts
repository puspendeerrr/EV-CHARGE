import { z } from 'zod';
import {
  dateStringSchema,
  timeStringSchema,
  timeToMinutes,
} from '../availability/availability.schema';

export const bookingIdParamSchema = z.object({
  id: z.string().uuid('Invalid booking ID format'),
});

export const createBookingSchema = z
  .object({
    chargerId: z.string().uuid('Invalid charger ID format'),
    bookingDate: dateStringSchema,
    startTime: timeStringSchema,
    endTime: timeStringSchema,
    estimatedEnergyKwh: z
      .number({ error: 'Estimated energy must be a number' })
      .finite('Estimated energy must be a finite number')
      .positive('Estimated energy must be greater than 0 kWh')
      .max(500, 'Estimated energy must be at most 500 kWh')
      .optional(),
    customerNote: z
      .string()
      .trim()
      .max(500, 'Customer note must be at most 500 characters')
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined)),
  })
  .refine(
    (data) => timeToMinutes(data.endTime) > timeToMinutes(data.startTime),
    {
      message: 'End time must be later than start time',
      path: ['endTime'],
    }
  );

export const hostActionNoteSchema = z.object({
  hostNote: z
    .string()
    .trim()
    .max(500, 'Host note must be at most 500 characters')
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export const cancelBookingSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500, 'Cancellation reason must be at most 500 characters')
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type HostActionNoteInput = z.infer<typeof hostActionNoteSchema>;
export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;
