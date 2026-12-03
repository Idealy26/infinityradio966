import { Router } from 'express';
import type { PublicSiteData } from '../../types.js';
import { rateLimit } from '../auth.js';
import { checkDb } from '../db.js';
import { HttpError, idParam, notFound, wrap } from '../http.js';
import { contactSchema, newsletterSchema } from '../schemas.js';
import * as store from '../storage.js';
import { validate } from '../validation.js';

export const publicRouter = Router();

publicRouter.get('/health', wrap(async (_req, res) => {
  const db = await checkDb();
  res.status(db ? 200 : 503).json({ ok: db, db });
}));

/** Toutes les données du site public en un seul appel. */
publicRouter.get('/site', wrap(async (_req, res) => {
  const [settings, stations, shows, news, schedule, team] = await Promise.all([
    store.settings.get(),
    store.stations.list(),
    store.shows.list(true),
    store.news.list(true),
    store.schedule.list(),
    store.team.list(),
  ]);
  const data: PublicSiteData = {
    settings,
    stations,
    shows,
    // Le contenu complet est chargé à l'ouverture de l'article
    news: news.slice(0, 60).map((n) => ({ ...n, content: '' })),
    schedule,
    team,
  };
  res.setHeader('Cache-Control', 'public, max-age=30');
  res.json(data);
}));

publicRouter.get('/news/:id', wrap(async (req, res) => {
  const item = await store.news.getPublic(idParam(req, 'Article'));
  if (!item) throw notFound('Article');
  res.json(item);
}));

publicRouter.post(
  '/contact',
  rateLimit('contact', 5, 60 * 60 * 1000, 'Trop de messages envoyés, réessayez plus tard'),
  wrap(async (req, res) => {
    const settings = await store.settings.get();
    if (!settings.enableContactForm) throw new HttpError(403, 'Le formulaire de contact est désactivé');
    // Champ piège invisible : rempli uniquement par les robots
    if (req.body?.website) return res.status(204).end();
    const data = validate<{ name: string; email: string; message: string }>(contactSchema, req.body, 'create');
    await store.messages.create(data as { name: string; email: string; message: string }, req.ip);
    res.status(204).end();
  }),
);

publicRouter.post(
  '/newsletter',
  rateLimit('newsletter', 10, 60 * 60 * 1000, 'Trop de tentatives, réessayez plus tard'),
  wrap(async (req, res) => {
    const settings = await store.settings.get();
    if (!settings.enableNewsletter) throw new HttpError(403, 'La newsletter est désactivée');
    if (req.body?.website) return res.status(204).end();
    const { email } = validate<{ email: string }>(newsletterSchema, req.body, 'create');
    await store.subscribers.add(email!);
    res.status(204).end();
  }),
);
