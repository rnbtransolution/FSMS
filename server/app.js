import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { config } from './config.js';
import { getDb } from './db/database.js';
import {
  attachSession,
  corsMiddleware,
  createRateLimiter,
  errorHandler,
  permissionsPolicyMiddleware,
  securityHeadersMiddleware,
} from './middleware/security.js';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/course.js';
import paymentRoutes from './routes/payments.js';
import certificateRoutes from './routes/certificates.js';
import adminRoutes from './routes/admin.js';
import webhookRoutes from './routes/webhooks.js';

export function createApp() {
  // Ensure database & uploads directory exist on boot
  getDb();
  fs.mkdirSync(config.uploadsDir, { recursive: true });

  const app = express();
  app.disable('x-powered-by');
  if (config.isProd) {
    app.set('trust proxy', 1);
  }

  // Global security headers & CORS
  app.use(securityHeadersMiddleware());
  app.use(permissionsPolicyMiddleware);
  app.use(corsMiddleware);

  // Webhooks MUST be mounted before express.json() so HMAC verification reads raw request bytes
  app.use('/api/webhooks', webhookRoutes);

  // Body & cookie parsers with strict payload caps
  app.use(express.json({ limit: '200kb' }));
  app.use(express.urlencoded({ extended: false, limit: '200kb' }));
  app.use(cookieParser());

  // Global API rate limiting
  app.use(
    '/api',
    createRateLimiter({
      keyPrefix: 'api-global',
      windowMs: 60 * 1000,
      maxRequests: 120,
      message: 'Too many requests. Please slow down.',
    })
  );

  // Attach authenticated session (if valid HttpOnly cookie is present)
  app.use('/api', attachSession);

  // Health probe (no secrets or internals exposed)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'rnb-food-handler-platform', timestamp: new Date().toISOString() });
  });

  // Domain API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/course', courseRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/certificates', certificateRoutes);
  app.use('/api/admin', adminRoutes);

  // 404 for unknown /api routes
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'API endpoint not found.' },
    });
  });

  // Serve compiled Vite frontend in production or whenever dist/ exists
  const distDir = path.resolve(import.meta.dirname, '../dist');
  if (fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        index: 'index.html',
        maxAge: config.isProd ? '1d' : 0,
      })
    );
    app.get(/^\/(?!api\/|video\/|audio\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
