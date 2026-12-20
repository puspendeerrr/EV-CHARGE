import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import {
  loginEmailRateLimiter,
  loginIpRateLimiter,
  refreshRateLimiter,
  registerRateLimiter,
} from '../../middleware/rateLimit.middleware';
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
  registerRateLimiter,
  validateBody(registerSchema),
  registerController
);

authRouter.post(
  '/login',
  loginIpRateLimiter,
  validateBody(loginSchema),
  loginEmailRateLimiter,
  loginController
);

authRouter.post('/refresh', refreshRateLimiter, refreshController);

authRouter.post('/logout', logoutController);

authRouter.get('/me', requireAuth, getMeController);

export { authRouter };
