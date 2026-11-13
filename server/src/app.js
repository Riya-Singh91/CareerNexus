import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import fs from 'fs';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errors.js';
import adminRoutes from './routes/admin.js';
import applicationRoutes from './routes/applications.js';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import jobRoutes from './routes/jobs.js';
import prepRoutes from './routes/prep.js';
import resumeRoutes from './routes/resume.js';
import skillRoutes from './routes/skills.js';
import { hasOperatorKey, HttpError } from './util/http.js';

export function createApp() {
  const app = express();
  if (env.isProd) app.set('trust proxy', 1);

  app.use(helmet());
  app.use(morgan(env.isProd ? 'combined' : 'dev'));
  app.use(cors({ origin: env.clientOrigin, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use((req, res, next) => {
    if (hasOperatorKey(req.body) || hasOperatorKey(req.query)) {
      return next(new HttpError(400, 'The request contained an unsupported field.'));
    }
    return next();
  });

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, ai: Boolean(env.openaiKey) });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/resume', resumeRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/prep', prepRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', notFound);

  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
