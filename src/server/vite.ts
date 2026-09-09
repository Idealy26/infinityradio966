import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Express, NextFunction, Request, Response } from 'express';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '../..');

/**
 * Dev : monte Vite en middleware sur le serveur Express.
 * L'app et l'API partagent le port 3001 — aucune configuration CORS nécessaire.
 */
export async function attachVite(app: Express): Promise<void> {
  const { createServer } = await import('vite');

  const vite = await createServer({
    root: projectRoot,
    server: { middlewareMode: true },
    appType: 'custom',
  });

  app.use(vite.middlewares);

  // Fallback SPA. Express 5 (path-to-regexp v8) n'accepte plus le joker '*' :
  // un middleware sans chemin, monté en dernier, joue le même rôle.
  app.use(async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') return next();
    try {
      const template = readFileSync(resolve(projectRoot, 'index.html'), 'utf-8');
      const html = await vite.transformIndexHtml(req.originalUrl, template);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
    } catch (err) {
      vite.ssrFixStacktrace(err as Error);
      next(err);
    }
  });
}

/** Production : sert le build de `dist/` avec fallback SPA. */
export function serveStatic(app: Express): void {
  const dist = resolve(projectRoot, 'dist');
  app.use(express.static(dist, { index: false, maxAge: '1y' }));
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') return next();
    res.sendFile(resolve(dist, 'index.html'));
  });
}