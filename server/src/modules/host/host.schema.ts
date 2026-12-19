import { z } from 'zod';
import {
  indianPhoneRequiredSchema,
  indianPinCodeSchema,
} from '../../utils/validation.utils';

export const hostOnboardingSchema = z.object({
  fullName: z
    .string({ error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name must be at most 80 characters'),
  phone: indianPhoneRequiredSchema,
  addressLine: z
    .string({ error: 'Address is required' })
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address must be at most 200 characters'),
  city: z
    .string({ error: 'City is required' })
    .trim()
    .min(2, 'City must be at least 2 characters')
    .max(80, 'City must be at most 80 characters'),
  state: z
    .string({ error: 'State is required' })
    .trim()
    .min(2, 'State must be at least 2 characters')
    .max(80, 'State must be at most 80 characters'),
  pinCode: indianPinCodeSchema,
  acceptedTerms: z.literal(true, {
    error: 'You must agree to the host terms to complete onboarding',
  }),
});

export type HostOnboardingInput = z.infer<typeof hostOnboardingSchema>;
