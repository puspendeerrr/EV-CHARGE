import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import {
  listNotificationsQuerySchema,
  notificationIdParamSchema,
} from './notification.schema';
import {
  deleteOwnNotification,
  getUnreadNotificationCount,
  listUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from './notification.service';

export async function getNotificationsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const parsed = listNotificationsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw parsed.error;
    }

    const data = await listUserNotifications(req.auth.userId, parsed.data);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getUnreadCountController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const unreadCount = await getUnreadNotificationCount(req.auth.userId);
    res.status(200).json({
      success: true,
      data: { unreadCount },
    });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationReadController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const parsed = notificationIdParamSchema.safeParse({ id: req.params.id });
    if (!parsed.success) {
      throw parsed.error;
    }

    const notification = await markNotificationAsRead(
      req.auth.userId,
      parsed.data.id
    );
    res.status(200).json({
      success: true,
      data: { notification },
    });
  } catch (error) {
    next(error);
  }
}

export async function markAllNotificationsReadController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const data = await markAllNotificationsAsRead(req.auth.userId);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteNotificationController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.auth) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const parsed = notificationIdParamSchema.safeParse({ id: req.params.id });
    if (!parsed.success) {
      throw parsed.error;
    }

    await deleteOwnNotification(req.auth.userId, parsed.data.id);
    res.status(200).json({
      success: true,
      message: 'Notification deleted',
    });
  } catch (error) {
    next(error);
  }
}
