import { config } from './config.js';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { loadSession } from './auth.js';
import { migrate, pool } from './db.js';
import { errorHandler, HttpError } from './http.js';
import { adminRouter, authRouter } from './routes/admin.js';
import { publicRouter } from './routes/public.js';
import { ensureAdminAccount, startJobs } from './setup.js';
import { ensureUploadDir, serveUploads } from './uploads.js';
import { attachVite, serveStatic } from './vite.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy);

app.use(
  helmet({
    // Le lecteur lit des flux audio et des images hébergés n'importe où :
    // une CSP stricte casserait la configuration faite depuis l'admin.
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-site' },
  }),
);
app.use(compression());
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());

/** Protection CSRF : une écriture doit venir du site lui-même. */
function sameOrigin(req: Request, _res: Response, next: NextFunction) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  const origin = req.get('origin');
  if (!origin) return next();
  try {
    if (new URL(origin).host === req.get('host')) return next();
  } catch {
    // origine illisible → refus
  }
  next(new HttpError(403, 'Origine non autorisée'));
}

app.use('/api', sameOrigin, loadSession);
app.use('/api', publicRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Route inconnue' }));
app.use('/api', errorHandler);

app.use('/uploads', serveUploads);

async function start() {
  ensureUploadDir();
  await migrate();
  await ensureAdminAccount();

  if (config.isProd) serveStatic(app);
  else await attachVite(app);

  app.use(errorHandler);

  const server = app.listen(config.port, () => {
    console.log(`[server] http://localhost:${config.port} (${config.isProd ? 'production' : 'développement'})`);
  });
  const stopJobs = startJobs();

  const shutdown = (signal: string) => {
    console.log(`[server] ${signal} reçu, arrêt…`);
    stopJobs();
    server.close(() => {
      pool.end().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('[server] démarrage impossible :', err);
  process.exit(1);
});
