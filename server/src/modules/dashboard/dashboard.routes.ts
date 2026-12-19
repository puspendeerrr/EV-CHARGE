import { Role } from '@prisma/client';
import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import { getCustomerDashboardController } from './dashboard.controller';

const dashboardRouter = Router();

dashboardRouter.use(requireAuth, requireRole(Role.USER, Role.ADMIN));

dashboardRouter.get('/customer', getCustomerDashboardController);

export { dashboardRouter };
