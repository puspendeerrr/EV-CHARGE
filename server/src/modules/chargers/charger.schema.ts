import { ConnectorType, PricingType } from '@prisma/client';
import { z } from 'zod';
import { indianPinCodeSchema } from '../../utils/validation.utils';

export const chargerIdParamSchema = z.object({
  id: z.string().uuid('Invalid charger ID format'),
});

function emptyStringToUndefined(val: unknown): unknown {
  if (typeof val === 'string' && val.trim() === '') {
    return undefined;
  }
  return val;
}

const optionalTrimmedString = (maxLen: number, label: string) =>
  z.preprocess(
    emptyStringToUndefined,
    z
      .string({ error: `${label} must be a string` })
      .trim()
      .min(1)
      .max(maxLen, `${label} must be at most ${maxLen} characters`)
      .optional()
  );

const optionalBoundedNumber = (minVal: number, maxVal: number, label: string) =>
  z.preprocess(
    emptyStringToUndefined,
    z.coerce
      .number({ error: `${label} must be a valid number` })
      .finite(`${label} must be a finite number`)
      .min(minVal, `${label} must be at least ${minVal}`)
      .max(maxVal, `${label} must be at most ${maxVal}`)
      .optional()
  );

export const listChargersQuerySchema = z
  .object({
    search: optionalTrimmedString(100, 'Search query'),
    city: optionalTrimmedString(80, 'City'),
    state: optionalTrimmedString(80, 'State'),
    pinCode: z.preprocess(
      emptyStringToUndefined,
      indianPinCodeSchema.optional()
    ),
    connectorType: z.preprocess(
      emptyStringToUndefined,
      z
        .enum([
          ConnectorType.SOCKET_15A,
          ConnectorType.TYPE_2_AC,
          ConnectorType.CCS2_DC,
          ConnectorType.CHADEMO,
        ])
        .optional()
    ),
    pricingType: z.preprocess(
      emptyStringToUndefined,
      z.enum([PricingType.PER_HOUR, PricingType.PER_KWH]).optional()
    ),
    minPrice: optionalBoundedNumber(0, 100000, 'Minimum price'),
    maxPrice: optionalBoundedNumber(0, 100000, 'Maximum price'),
    minPower: optionalBoundedNumber(0, 500, 'Minimum power'),
    maxPower: optionalBoundedNumber(0, 500, 'Maximum power'),
    sortBy: z.preprocess(
      emptyStringToUndefined,
      z.enum(['price', 'power', 'newest']).default('newest')
    ),
    sortOrder: z.preprocess(
      emptyStringToUndefined,
      z.enum(['asc', 'desc']).optional()
    ),
    page: z.preprocess(
      emptyStringToUndefined,
      z.coerce
        .number({ error: 'Page must be a whole number' })
        .int('Page must be a whole number')
        .min(1, 'Page must be at least 1')
        .max(10000, 'Page is out of range')
        .default(1)
    ),
    limit: z.preprocess(
      emptyStringToUndefined,
      z.coerce
        .number({ error: 'Limit must be a whole number' })
        .int('Limit must be a whole number')
        .min(1, 'Limit must be at least 1')
        .max(50, 'Limit must be at most 50')
        .default(12)
    ),
  })
  .superRefine((data, ctx) => {
    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice > data.maxPrice
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minPrice'],
        message: 'Minimum price cannot exceed maximum price',
      });
    }

    if (
      data.minPower !== undefined &&
      data.maxPower !== undefined &&
      data.minPower > data.maxPower
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minPower'],
        message: 'Minimum power cannot exceed maximum power',
      });
    }
  });

export type ListChargersQuery = z.infer<typeof listChargersQuerySchema>;

const chargerBaseFields = {
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title must be at most 120 characters'),
  description: z
    .string({ error: 'Description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be at most 1000 characters'),
  address: z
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
  latitude: z
    .number({ error: 'Latitude must be a number' })
    .finite('Latitude must be a finite number')
    .min(-90, 'Latitude must be between -90 and 90')
    .max(90, 'Latitude must be between -90 and 90')
    .nullable()
    .optional(),
  longitude: z
    .number({ error: 'Longitude must be a number' })
    .finite('Longitude must be a finite number')
    .min(-180, 'Longitude must be between -180 and 180')
    .max(180, 'Longitude must be between -180 and 180')
    .nullable()
    .optional(),
  connectorType: z.enum(
    [
      ConnectorType.SOCKET_15A,
      ConnectorType.TYPE_2_AC,
      ConnectorType.CCS2_DC,
      ConnectorType.CHADEMO,
    ],
    {
      error:
        'Connector type must be SOCKET_15A, TYPE_2_AC, CCS2_DC, or CHADEMO',
    }
  ),
  chargerPowerKw: z
    .number({ error: 'Charger power (kW) is required' })
    .finite('Charger power must be a finite number')
    .positive('Charger power must be greater than 0 kW')
    .max(500, 'Charger power must be at most 500 kW'),
  pricingType: z.enum([PricingType.PER_HOUR, PricingType.PER_KWH], {
    error: 'Pricing type must be PER_HOUR or PER_KWH',
  }),
  price: z
    .number({ error: 'Price is required' })
    .finite('Price must be a finite number')
    .positive('Price must be greater than 0')
    .max(100000, 'Price must be at most 100000'),
  isAvailable: z.boolean().optional(),
};

export const createChargerSchema = z.object({
  ...chargerBaseFields,
  isAvailable: z.boolean().optional().default(true),
});

export const updateChargerSchema = z
  .object({
    title: chargerBaseFields.title.optional(),
    description: chargerBaseFields.description.optional(),
    address: chargerBaseFields.address.optional(),
    city: chargerBaseFields.city.optional(),
    state: chargerBaseFields.state.optional(),
    pinCode: chargerBaseFields.pinCode.optional(),
    latitude: chargerBaseFields.latitude,
    longitude: chargerBaseFields.longitude,
    connectorType: chargerBaseFields.connectorType.optional(),
    chargerPowerKw: chargerBaseFields.chargerPowerKw.optional(),
    pricingType: chargerBaseFields.pricingType.optional(),
    price: chargerBaseFields.price.optional(),
    isAvailable: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update the charger',
  });

export type CreateChargerInput = z.infer<typeof createChargerSchema>;
export type UpdateChargerInput = z.infer<typeof updateChargerSchema>;
