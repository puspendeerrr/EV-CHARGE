import { z } from 'zod';

export const notificationIdParamSchema = z.object({
  id: z.string().uuid('Invalid notification id'),
});

export const listNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1')
    .max(50, 'Limit cannot exceed 50')
    .default(10),
  unreadOnly: z
    .preprocess((val) => {
      if (val === undefined || val === '') return false;
      if (val === true || val === 'true') return true;
      if (val === false || val === 'false') return false;
      return val;
    }, z.boolean({ message: 'unreadOnly must be true or false' }))
    .default(false),
});

export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;
