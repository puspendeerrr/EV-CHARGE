import { Role } from '@prisma/client';
import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import {
  getHostChargersController,
  getHostDashboardController,
  getHostProfileController,
  hostOnboardingController,
} from './host.controller';
import { hostOnboardingSchema } from './host.schema';

const hostRouter = Router();

hostRouter.use(requireAuth, requireRole(Role.USER, Role.ADMIN));

hostRouter.post(
  '/onboarding',
  validateBody(hostOnboardingSchema),
  hostOnboardingController
);

hostRouter.get('/profile', getHostProfileController);

hostRouter.get('/dashboard', getHostDashboardController);

hostRouter.get('/chargers', getHostChargersController);

export { hostRouter };
