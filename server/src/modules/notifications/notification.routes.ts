import { Role } from '@prisma/client';
import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import {
  deleteNotificationController,
  getNotificationsController,
  getUnreadCountController,
  markAllNotificationsReadController,
  markNotificationReadController,
} from './notification.controller';

const notificationRouter = Router();

notificationRouter.use(requireAuth, requireRole(Role.USER, Role.ADMIN));

notificationRouter.get('/', getNotificationsController);
notificationRouter.get('/unread-count', getUnreadCountController);
notificationRouter.patch('/read-all', markAllNotificationsReadController);
notificationRouter.patch('/:id/read', markNotificationReadController);
notificationRouter.delete('/:id', deleteNotificationController);

export { notificationRouter };
