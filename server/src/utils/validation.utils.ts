import { z } from 'zod';

const INDIAN_MOBILE_REGEX = /^(?:\+91|91|0)?([6-9]\d{9})$/;
const STRICT_INDIAN_MOBILE_REGEX = /^\+91[6-9]\d{9}$/;
const INDIAN_PIN_REGEX = /^[1-9]\d{5}$/;

export function normalizeIndianPhone(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const compact = raw.replace(/[\s\-()]/g, '');
  if (!compact) return undefined;
  const match = INDIAN_MOBILE_REGEX.exec(compact);
  if (!match) return compact;
  return `+91${match[1]}`;
}

export const indianPhoneOptionalSchema = z
  .string()
  .optional()
  .transform((val) => normalizeIndianPhone(val))
  .refine(
    (val) => val === undefined || STRICT_INDIAN_MOBILE_REGEX.test(val),
    'Please enter a valid Indian mobile number (+91 followed by 10 digits)'
  );

export const indianPhoneRequiredSchema = z
  .string({ error: 'Mobile number is required' })
  .trim()
  .min(1, 'Mobile number is required')
  .transform((val) => normalizeIndianPhone(val) ?? '')
  .refine(
    (val) => STRICT_INDIAN_MOBILE_REGEX.test(val),
    'Please enter a valid Indian mobile number (+91 followed by 10 digits)'
  );

export const indianPinCodeSchema = z
  .string({ error: 'PIN code is required' })
  .trim()
  .regex(INDIAN_PIN_REGEX, 'Please enter a valid 6-digit Indian PIN code');
