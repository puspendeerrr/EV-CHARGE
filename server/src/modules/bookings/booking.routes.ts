import { Role } from '@prisma/client';
import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import {
  cancelBookingController,
  completeBookingController,
  confirmBookingController,
  createBookingController,
  getBookingByIdController,
  getHostBookingsController,
  getMyBookingsController,
  rejectBookingController,
} from './booking.controller';
import {
  cancelBookingSchema,
  createBookingSchema,
  hostActionNoteSchema,
} from './booking.schema';

const bookingRouter = Router();

bookingRouter.use(requireAuth, requireRole(Role.USER, Role.ADMIN));

bookingRouter.post('/', validateBody(createBookingSchema), createBookingController);
bookingRouter.get('/my', getMyBookingsController);
bookingRouter.get('/host', getHostBookingsController);
bookingRouter.get('/:id', getBookingByIdController);

bookingRouter.patch(
  '/:id/confirm',
  validateBody(hostActionNoteSchema),
  confirmBookingController
);
bookingRouter.patch(
  '/:id/reject',
  validateBody(hostActionNoteSchema),
  rejectBookingController
);
bookingRouter.patch(
  '/:id/cancel',
  validateBody(cancelBookingSchema),
  cancelBookingController
);
bookingRouter.patch(
  '/:id/complete',
  validateBody(hostActionNoteSchema),
  completeBookingController
);

export { bookingRouter };
