import config from './config/env'; // Must be first — loads dotenv
import prisma from './config/prisma';
import { createApp } from './app';

const app = createApp();

async function bootstrap(): Promise<void> {
  try {
    // Verify database connectivity before accepting traffic
    await prisma.$connect();
    console.log('✅  Database connected successfully');

    const server = app.listen(config.PORT, () => {
      console.log(`🚀  Server running on http://localhost:${config.PORT}`);
      console.log(`📦  Environment: ${config.NODE_ENV}`);
      console.log(`🔗  API base:    http://localhost:${config.PORT}/api/v1`);
    });

    // ── Graceful Shutdown ──────────────────────────────────
    const shutdown = async (signal: string): Promise<void> => {
      console.log(`\n🛑  ${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        console.log('✅  Database disconnected. Process exiting.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    process.on('SIGINT', () => void shutdown('SIGINT'));

    // ── Unhandled Rejections ───────────────────────────────
    process.on('unhandledRejection', (reason) => {
      console.error('❌  Unhandled Promise Rejection:', reason);
      void shutdown('UNHANDLED_REJECTION');
    });

    process.on('uncaughtException', (err) => {
      console.error('❌  Uncaught Exception:', err);
      void shutdown('UNCAUGHT_EXCEPTION');
    });
  } catch (error) {
    console.error('❌  Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

void bootstrap();
