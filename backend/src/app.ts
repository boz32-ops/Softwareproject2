import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { ENV } from './config/env';
import { apiLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import authRoutes from './routes/authRoutes';
import reportRoutes from './routes/reportRoutes';
import notificationRoutes from './routes/notificationRoutes';
import adminRoutes from './routes/adminRoutes';
import departmentRoutes from './routes/departmentRoutes';
import adRoutes from './routes/adRoutes';
import localServiceRoutes from './routes/localServiceRoutes';

export function createApp() {
  const app = express();

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow image access across origins
    })
  );

  // CORS configuration
  app.use(
    cors({
      origin: [ENV.CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parsers
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Static files for uploaded images
  app.use('/uploads', express.static(ENV.UPLOAD_DIR));

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'UP',
      platform: 'Amar Elaka',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  // Apply general rate limiter
  app.use('/api', apiLimiter);

  // Mount API modules
  app.use('/api/auth', authRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/departments', departmentRoutes);
  app.use('/api/ads', adRoutes);
  app.use('/api/services', localServiceRoutes);

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'API route not found.' });
  });

  // Global error handler
  app.use(errorHandler);

  return app;
}
