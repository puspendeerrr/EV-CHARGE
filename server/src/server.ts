import { app } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

const HOST = '0.0.0.0';

const server = app.listen(env.PORT, HOST, () => {
  console.log(`[Server] Listening on http://${HOST}:${env.PORT} (${env.NODE_ENV})`);
  if (!env.DATABASE_URL) {
    console.warn('[Server] DATABASE_URL is not set. Add it to server/.env to enable PostgreSQL.');
  }
});

async function shutdown(signal: string): Promise<void> {
  console.log(`[Server] Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
