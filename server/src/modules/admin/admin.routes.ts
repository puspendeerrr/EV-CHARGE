import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import {
  getAdminBookingDetailsController,
  getAdminChargerDetailsController,
  getAdminDashboardController,
  getAdminHostDetailsController,
  getAdminUserDetailsController,
  listAdminActivityController,
  listAdminBookingsController,
  listAdminChargersController,
  listAdminHostsController,
  listAdminReviewsController,
  listAdminUsersController,
  moderateChargerController,
  moderateReviewController,
  reactivateHostController,
  reactivateUserController,
  suspendHostController,
  suspendUserController,
} from './admin.controller';
import {
  moderateChargerBodySchema,
  moderateReviewBodySchema,
  reactivateUserBodySchema,
  suspendUserBodySchema,
} from './admin.schema';

const adminRouter = Router();

// Strictly enforce authenticated ADMIN role on every admin route
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/dashboard', getAdminDashboardController);

adminRouter.get('/users', listAdminUsersController);
adminRouter.get('/users/:id', getAdminUserDetailsController);
adminRouter.patch(
  '/users/:id/suspend',
  validateBody(suspendUserBodySchema),
  suspendUserController
);
adminRouter.patch(
  '/users/:id/activate',
  validateBody(reactivateUserBodySchema),
  reactivateUserController
);

adminRouter.get('/hosts', listAdminHostsController);
adminRouter.get('/hosts/:id', getAdminHostDetailsController);
adminRouter.patch(
  '/hosts/:id/suspend',
  validateBody(suspendUserBodySchema),
  suspendHostController
);
adminRouter.patch(
  '/hosts/:id/activate',
  validateBody(reactivateUserBodySchema),
  reactivateHostController
);

adminRouter.get('/chargers', listAdminChargersController);
adminRouter.get('/chargers/:id', getAdminChargerDetailsController);
adminRouter.patch(
  '/chargers/:id/moderate',
  validateBody(moderateChargerBodySchema),
  moderateChargerController
);

adminRouter.get('/bookings', listAdminBookingsController);
adminRouter.get('/bookings/:id', getAdminBookingDetailsController);

adminRouter.get('/reviews', listAdminReviewsController);
adminRouter.patch(
  '/reviews/:id/moderate',
  validateBody(moderateReviewBodySchema),
  moderateReviewController
);

adminRouter.get('/activity', listAdminActivityController);

export { adminRouter };
