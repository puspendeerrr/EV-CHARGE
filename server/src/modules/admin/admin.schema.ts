import {
  AdminActionType,
  AdminTargetType,
  BookingStatus,
  ConnectorType,
  Role,
} from '@prisma/client';
import { z } from 'zod';

const DATE_YMD_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const paginationFields = {
  page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1')
    .max(50, 'Limit cannot exceed 50')
    .default(10),
};

export const adminUuidParamSchema = z.object({
  id: z.string().uuid('Invalid resource id'),
});

export const listAdminUsersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  role: z.enum([Role.USER, Role.ADMIN]).optional(),
  status: z.enum(['all', 'active', 'suspended']).default('all'),
  registeredFrom: z
    .string()
    .trim()
    .regex(DATE_YMD_REGEX, 'registeredFrom must be YYYY-MM-DD')
    .optional(),
  registeredTo: z
    .string()
    .trim()
    .regex(DATE_YMD_REGEX, 'registeredTo must be YYYY-MM-DD')
    .optional(),
  ...paginationFields,
});

export const suspendUserBodySchema = z.object({
  reason: z
    .string({ error: 'Suspension reason is required' })
    .trim()
    .min(3, 'Reason must be at least 3 characters')
    .max(500, 'Reason cannot exceed 500 characters'),
});

export const reactivateUserBodySchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500, 'Reason cannot exceed 500 characters')
    .optional(),
});

export const listAdminHostsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['all', 'active', 'suspended']).default('all'),
  ...paginationFields,
});

export const listAdminChargersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  connectorType: z
    .enum([
      ConnectorType.SOCKET_15A,
      ConnectorType.TYPE_2_AC,
      ConnectorType.CCS2_DC,
      ConnectorType.CHADEMO,
    ])
    .optional(),
  availability: z
    .enum(['all', 'available', 'unavailable', 'hidden'])
    .default('all'),
  ...paginationFields,
});

export const moderateChargerBodySchema = z.object({
  action: z.enum(['HIDE', 'RESTORE']),
  reason: z
    .string({ error: 'Moderation reason is required' })
    .trim()
    .min(3, 'Reason must be at least 3 characters')
    .max(500, 'Reason cannot exceed 500 characters'),
});

export const listAdminBookingsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z
    .enum([
      BookingStatus.PENDING,
      BookingStatus.CONFIRMED,
      BookingStatus.REJECTED,
      BookingStatus.CANCELLED,
      BookingStatus.COMPLETED,
    ])
    .optional(),
  bookingDate: z
    .string()
    .trim()
    .regex(DATE_YMD_REGEX, 'bookingDate must be YYYY-MM-DD')
    .optional(),
  ...paginationFields,
});

export const listAdminReviewsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  moderation: z.enum(['all', 'visible', 'hidden']).default('all'),
  ...paginationFields,
});

export const moderateReviewBodySchema = z.object({
  action: z.enum(['HIDE', 'RESTORE']),
  reason: z
    .string({ error: 'Moderation reason is required' })
    .trim()
    .min(3, 'Reason must be at least 3 characters')
    .max(500, 'Reason cannot exceed 500 characters'),
});

export const listAdminActivityQuerySchema = z.object({
  actionType: z
    .enum([
      AdminActionType.USER_SUSPENDED,
      AdminActionType.USER_REACTIVATED,
      AdminActionType.HOST_SUSPENDED,
      AdminActionType.HOST_REACTIVATED,
      AdminActionType.CHARGER_HIDDEN,
      AdminActionType.CHARGER_REACTIVATED,
      AdminActionType.REVIEW_HIDDEN,
      AdminActionType.REVIEW_RESTORED,
    ])
    .optional(),
  targetType: z
    .enum([
      AdminTargetType.USER,
      AdminTargetType.HOST,
      AdminTargetType.CHARGER,
      AdminTargetType.REVIEW,
    ])
    .optional(),
  ...paginationFields,
});

export type ListAdminUsersQuery = z.infer<typeof listAdminUsersQuerySchema>;
export type ListAdminHostsQuery = z.infer<typeof listAdminHostsQuerySchema>;
export type ListAdminChargersQuery = z.infer<
  typeof listAdminChargersQuerySchema
>;
export type ListAdminBookingsQuery = z.infer<
  typeof listAdminBookingsQuerySchema
>;
export type ListAdminReviewsQuery = z.infer<typeof listAdminReviewsQuerySchema>;
export type ListAdminActivityQuery = z.infer<
  typeof listAdminActivityQuerySchema
>;
export type ModerateActionInput = z.infer<typeof moderateChargerBodySchema>;
