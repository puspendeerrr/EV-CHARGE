import { z } from 'zod';

export const reviewIdParamSchema = z.object({
  id: z.string().uuid('Invalid review ID format'),
});

export const chargerReviewsParamSchema = z.object({
  chargerId: z.string().uuid('Invalid charger ID format'),
});

export const hostReviewsParamSchema = z.object({
  hostId: z.string().uuid('Invalid host ID format'),
});

const ratingSchema = z
  .number({ error: 'Rating is required' })
  .int('Rating must be a whole number between 1 and 5')
  .min(1, 'Rating must be at least 1 star')
  .max(5, 'Rating must be at most 5 stars');

export const createReviewSchema = z.object({
  bookingId: z.string().uuid('Invalid booking ID format'),
  rating: ratingSchema,
  comment: z
    .string()
    .trim()
    .max(1000, 'Comment must be at most 1000 characters')
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export const updateReviewSchema = z
  .object({
    rating: ratingSchema.optional(),
    comment: z
      .string()
      .trim()
      .max(1000, 'Comment must be at most 1000 characters')
      .nullable()
      .optional()
      .transform((val) => {
        if (val === undefined) return undefined;
        if (val === null || val.length === 0) return null;
        return val;
      }),
  })
  .refine(
    (data) => data.rating !== undefined || data.comment !== undefined,
    {
      message: 'Provide a rating or comment to update the review',
    }
  );

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
