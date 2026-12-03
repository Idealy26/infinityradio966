import type { NextFunction, Request, Response } from 'express';

/** Erreur métier : renvoyée au client avec son code HTTP et son message. */
export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const notFound = (what: string) => new HttpError(404, `${what} introuvable`);

/**
 * Express 5 type `req.params[x]` en `string | string[]`. Nos routes n'utilisent
 * que des paramètres simples : on les ramène à `string`.
 */
export type Req = Request<Record<string, string>>;

/** Enveloppe une route async : toute exception part dans le gestionnaire d'erreurs. */
export const wrap =
  (fn: (req: Req, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req as unknown as Req, res).catch(next);
  };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value);
}

/** Lit `req.params.id` ; un identifiant mal formé donne un 404 plutôt qu'une erreur SQL. */
export function idParam(req: Req, what: string): string {
  const id = req.params.id;
  if (!isUuid(id)) throw notFound(what);
  return id;
}

/** Gestionnaire d'erreurs final : messages propres, pas de fuite de détails internes. */
export function errorHandler(err: unknown, _req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }

  // Corps JSON invalide ou trop volumineux (body-parser)
  const e = err as { type?: string; status?: number; code?: string; constraint?: string };
  if (e.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON invalide' });
  if (e.type === 'entity.too.large') return res.status(413).json({ error: 'Contenu trop volumineux' });

  // Violations de contraintes PostgreSQL
  if (e.code === '23505') return res.status(409).json({ error: 'Cette valeur existe déjà' });
  if (e.code === '23503') return res.status(400).json({ error: 'Référence invalide' });
  if (e.code === '23514') return res.status(400).json({ error: 'Valeur non autorisée' });

  console.error('[api]', err);
  res.status(500).json({ error: 'Erreur serveur' });
}
