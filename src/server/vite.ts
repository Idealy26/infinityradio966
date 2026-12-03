import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Express, NextFunction, Request, Response } from 'express';

// src/server (dev, tsx) ou build/server (prod, node) : la racine est deux niveaux au-dessus.
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * Dev : monte Vite en middleware sur le serveur Express.
 * L'app et l'API partagent le même port, rechargement à chaud compris.
 */
export async function attachVite(app: Express): Promise<void> {
  const { createServer } = await import('vite');
  const vite = await createServer({
    root: projectRoot,
    server: { middlewareMode: true },
    appType: 'custom',
  });

  app.use(vite.middlewares);

  // Fallback SPA (Express 5 n'accepte plus le joker '*')
  app.use(async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') return next();
    try {
      const template = await readFile(resolve(projectRoot, 'index.html'), 'utf-8');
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
  const indexHtml = resolve(dist, 'index.html');
  if (!existsSync(indexHtml)) {
    throw new Error('dist/index.html introuvable : lancez `npm run build` avant `npm start`.');
  }

  // Fichiers à nom haché par Vite : cache d'un an
  app.use('/assets', express.static(resolve(dist, 'assets'), { immutable: true, maxAge: '1y', index: false }));
  // Autres fichiers publics (favicon…) : cache court
  app.use(express.static(dist, { index: false, maxAge: '1h' }));

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(indexHtml);
  });
}
