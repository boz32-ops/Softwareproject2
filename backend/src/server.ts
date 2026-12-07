import { createApp } from './app';
import { connectDB } from './config/db';
import { ENV } from './config/env';

async function bootstrap() {
  console.log('🚀 Starting Amar Elaka Civic Platform Backend...');

  // Connect to database
  await connectDB();

  const app = createApp();

  const server = app.listen(ENV.PORT, () => {
    console.log(`=======================================================`);
    console.log(`  🌐 Amar Elaka Backend Server Running on Port ${ENV.PORT}`);
    console.log(`  🔗 Health Check: http://localhost:${ENV.PORT}/api/health`);
    console.log(`  📁 Uploads Directory: ${ENV.UPLOAD_DIR}`);
    console.log(`  🕒 Started at: ${new Date().toLocaleString()}`);
    console.log(`=======================================================`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n🛑 Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('Fatal initialization error:', err);
  process.exit(1);
});
