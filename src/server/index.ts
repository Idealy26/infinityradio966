import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { initDb, pool } from './db.js';
import { router } from './routes.js';
import { attachVite, serveStatic } from './vite.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const isDev = process.env.NODE_ENV !== 'production';

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ ok: true, env: process.env.NODE_ENV ?? 'development' }));
app.use('/api', router);

// 404 JSON pour toute route /api inconnue (évite de renvoyer le HTML de l'app)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Route inconnue' }));

async function start() {
  await initDb();

  if (isDev) {
    // Vite en middleware : un seul port pour l'API et le front, pas de CORS.
    await attachVite(app);
  } else {
    serveStatic(app);
  }

  app.listen(PORT, () => {
    console.log(`[server] http://localhost:${PORT} (${isDev ? 'dev' : 'production'})`);
  });
}

start().catch((err) => {
  console.error('[server] démarrage impossible :', err);
  process.exit(1);
});

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    await pool.end();
    process.exit(0);
  });
}