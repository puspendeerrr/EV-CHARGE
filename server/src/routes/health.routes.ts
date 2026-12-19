import { Router } from 'express';
import { env } from '../config/env';
import { prisma } from '../config/prisma';

const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  const timestamp = new Date().toISOString();

  if (!env.DATABASE_URL) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      server: 'ok',
      database: 'not_configured',
      message: 'DATABASE_URL is not configured in server/.env',
      timestamp,
    });
    return;
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      status: 'ok',
      server: 'ok',
      database: 'connected',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp,
    });
  } catch {
    res.status(503).json({
      success: false,
      status: 'degraded',
      server: 'ok',
      database: 'disconnected',
      message: 'Unable to reach PostgreSQL database',
      timestamp,
    });
  }
});

export { healthRouter };
