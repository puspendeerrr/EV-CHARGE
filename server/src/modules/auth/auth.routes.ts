import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { authRateLimiter } from '../../middleware/rateLimit.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import {
  getMeController,
  loginController,
  logoutController,
  refreshController,
  registerController,
} from './auth.controller';
import { loginSchema, registerSchema } from './auth.schema';

const authRouter = Router();

authRouter.post(
  '/register',
  authRateLimiter,
  validateBody(registerSchema),
  registerController
);

authRouter.post(
  '/login',
  authRateLimiter,
  validateBody(loginSchema),
  loginController
);

authRouter.post('/refresh', authRateLimiter, refreshController);

authRouter.post('/logout', logoutController);

authRouter.get('/me', requireAuth, getMeController);

export { authRouter };
