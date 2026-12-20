import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  optionalAuth,
  requireAuth,
  requireRole,
} from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import {
  createAvailabilityExceptionController,
  deleteAvailabilityExceptionController,
  getChargerAvailabilityController,
  putChargerAvailabilityController,
} from '../availability/availability.controller';
import {
  createAvailabilityExceptionSchema,
  putWeeklyAvailabilitySchema,
} from '../availability/availability.schema';
import {
  createChargerController,
  deleteChargerController,
  getPublicChargerController,
  listPublicChargersController,
  updateChargerController,
} from './charger.controller';
import { createChargerSchema, updateChargerSchema } from './charger.schema';

const chargerRouter = Router();

chargerRouter.get('/', listPublicChargersController);
chargerRouter.get('/:id/availability', getChargerAvailabilityController);
chargerRouter.get('/:id', optionalAuth, getPublicChargerController);

chargerRouter.put(
  '/:id/availability',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  validateBody(putWeeklyAvailabilitySchema),
  putChargerAvailabilityController
);

chargerRouter.post(
  '/:id/availability/exceptions',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  validateBody(createAvailabilityExceptionSchema),
  createAvailabilityExceptionController
);

chargerRouter.delete(
  '/:id/availability/exceptions/:exceptionId',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  deleteAvailabilityExceptionController
);

chargerRouter.post(
  '/',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  validateBody(createChargerSchema),
  createChargerController
);

chargerRouter.patch(
  '/:id',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  validateBody(updateChargerSchema),
  updateChargerController
);

chargerRouter.delete(
  '/:id',
  requireAuth,
  requireRole(Role.USER, Role.ADMIN),
  deleteChargerController
);

export { chargerRouter };
