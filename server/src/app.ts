import express from 'express';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { projectRoot } from './config.js';
import { authRouter } from './api/auth.js';
import { dataRouter } from './api/data.js';
import { coachRouter } from './api/coach.js';
import { auth, errorHandler } from './middleware/index.js';

export function createApp() {
  const app = express();
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(express.json({ limit: '50kb' }));
  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRouter);
  app.use('/api', auth, dataRouter, coachRouter);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  const dist = path.join(projectRoot, 'client', 'dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.use(errorHandler);
  return app;
}
