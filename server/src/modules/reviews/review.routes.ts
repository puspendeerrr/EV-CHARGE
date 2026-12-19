import { Role } from '@prisma/client';
import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import {
  createReviewController,
  deleteReviewController,
  getMyReviewsController,
  getPublicChargerReviewsController,
  getPublicHostReviewsController,
  updateReviewController,
} from './review.controller';
import { createReviewSchema, updateReviewSchema } from './review.schema';

const reviewRouter = Router();

reviewRouter.get('/charger/:chargerId', getPublicChargerReviewsController);
reviewRouter.get('/host/:hostId', getPublicHostReviewsController);

reviewRouter.get(
  '/my',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  getMyReviewsController
);

reviewRouter.post(
  '/',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  validateBody(createReviewSchema),
  createReviewController
);

reviewRouter.patch(
  '/:id',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  validateBody(updateReviewSchema),
  updateReviewController
);

reviewRouter.delete(
  '/:id',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  deleteReviewController
);

export { reviewRouter };
