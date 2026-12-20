import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import { notFoundHandler } from './middleware/notFound.middleware';
import { apiRateLimiter } from './middleware/rateLimit.middleware';
import { adminRouter } from './modules/admin/admin.routes';
import { authRouter } from './modules/auth/auth.routes';
import { bookingRouter } from './modules/bookings/booking.routes';
import { chargerRouter } from './modules/chargers/charger.routes';
import { dashboardRouter } from './modules/dashboard/dashboard.routes';
import { hostRouter } from './modules/host/host.routes';
import { notificationRouter } from './modules/notifications/notification.routes';
import { reviewRouter } from './modules/reviews/review.routes';
import { healthRouter } from './routes/health.routes';
import { AppError } from './utils/appError';

const app = express();

app.set('trust proxy', env.TRUST_PROXY_HOPS);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new AppError('Origin not allowed by CORS', 403, 'CORS_FORBIDDEN'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/api', apiRateLimiter);

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/host', hostRouter);
app.use('/api/chargers', chargerRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/reviews', reviewRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/admin', adminRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
