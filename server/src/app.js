import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { errorHandler } from './utils/http.js';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import learningRoutes from './routes/learning.js';
import meRoutes from './routes/me.js';
import discussionRoutes from './routes/discussions.js';
import instructorRoutes from './routes/instructor.js';
import adminRoutes from './routes/admin.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(cors({ origin: config.corsOrigin.split(','), credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  if (config.env !== 'test') app.use(morgan(config.isProduction ? 'combined' : 'dev'));

  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false });

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', app: config.appName, time: new Date().toISOString() }));
  app.use('/api/auth', config.env === 'test' ? (_q, _s, n) => n() : authLimiter, authRoutes);
  app.use('/api', courseRoutes);
  app.use('/api', meRoutes);
  app.use('/api', instructorRoutes);
  app.use('/api', adminRoutes);
  app.use('/api', discussionRoutes);
  app.use('/api', learningRoutes);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found' }));

  // Serve the built React client in production from the same origin.
  if (fs.existsSync(config.clientDist)) {
    app.use(express.static(config.clientDist, { maxAge: '7d', index: false }));
    app.get('*', (_req, res) => res.sendFile(path.join(config.clientDist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
