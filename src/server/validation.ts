import { HttpError, isUuid } from './http.js';

/**
 * Mini-validateur de payloads : chaque champ a un type, un libellé (pour les
 * messages d'erreur) et des bornes. Les champs inconnus sont ignorés, ce qui
 * empêche un client d'écrire une colonne non prévue.
 */
type Base = { label: string; required?: boolean };

export type Rule =
  | (Base & { type: 'string'; max?: number; min?: number; multiline?: boolean })
  | (Base & { type: 'url' })
  | (Base & { type: 'email' })
  | (Base & { type: 'color' })
  | (Base & { type: 'enum'; values: readonly string[] })
  | (Base & { type: 'int'; min?: number; max?: number })
  | (Base & { type: 'bool' })
  | (Base & { type: 'date' })
  | (Base & { type: 'uuid'; nullable?: boolean })
  | (Base & { type: 'nullableString'; max?: number });

export type Schema = Record<string, Rule>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const COLOR_RE = /^#[0-9a-f]{6}$/i;

const bad = (msg: string) => new HttpError(400, msg);

function checkValue(rule: Rule, raw: unknown): unknown {
  const { label } = rule;
  switch (rule.type) {
    case 'string': {
      if (typeof raw !== 'string') throw bad(`${label} : texte attendu`);
      // Retire les caractères de contrôle (hors retours à la ligne pour les textes longs)
      // eslint-disable-next-line no-control-regex
      const cleaned = raw.replace(rule.multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g : /[\u0000-\u001F]/g, '').trim();
      if (rule.required && cleaned.length === 0) throw bad(`${label} est obligatoire`);
      if (rule.min !== undefined && cleaned.length < rule.min) throw bad(`${label} : ${rule.min} caractères minimum`);
      const max = rule.max ?? 500;
      if (cleaned.length > max) throw bad(`${label} : ${max} caractères maximum`);
      return cleaned;
    }
    case 'nullableString': {
      if (raw === null) return null;
      if (typeof raw !== 'string') throw bad(`${label} : texte attendu`);
      const cleaned = raw.trim();
      if (cleaned.length > (rule.max ?? 200)) throw bad(`${label} : trop long`);
      return cleaned || null;
    }
    case 'url': {
      if (typeof raw !== 'string') throw bad(`${label} : URL attendue`);
      const v = raw.trim();
      if (v === '') {
        if (rule.required) throw bad(`${label} est obligatoire`);
        return '';
      }
      // Fichiers envoyés via l'admin (/uploads/...) ou URL http(s) absolue
      if (v.startsWith('/uploads/') && !v.includes('..')) return v;
      try {
        const u = new URL(v);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error();
      } catch {
        throw bad(`${label} : URL invalide (http:// ou https://)`);
      }
      if (v.length > 2000) throw bad(`${label} : URL trop longue`);
      return v;
    }
    case 'email': {
      if (typeof raw !== 'string') throw bad(`${label} : email attendu`);
      const v = raw.trim().toLowerCase();
      if (v === '' && !rule.required) return '';
      if (!EMAIL_RE.test(v) || v.length > 254) throw bad(`${label} : adresse email invalide`);
      return v;
    }
    case 'color': {
      if (typeof raw !== 'string' || !COLOR_RE.test(raw)) throw bad(`${label} : couleur invalide (#RRGGBB)`);
      return raw.toUpperCase();
    }
    case 'enum': {
      if (typeof raw !== 'string' || !rule.values.includes(raw)) throw bad(`${label} : valeur non autorisée`);
      return raw;
    }
    case 'int': {
      const n = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw;
      if (typeof n !== 'number' || !Number.isInteger(n)) throw bad(`${label} : nombre entier attendu`);
      if (rule.min !== undefined && n < rule.min) throw bad(`${label} : minimum ${rule.min}`);
      if (rule.max !== undefined && n > rule.max) throw bad(`${label} : maximum ${rule.max}`);
      return n;
    }
    case 'bool': {
      if (typeof raw !== 'boolean') throw bad(`${label} : vrai/faux attendu`);
      return raw;
    }
    case 'date': {
      if (typeof raw !== 'string' || Number.isNaN(Date.parse(raw))) throw bad(`${label} : date invalide`);
      return new Date(raw).toISOString();
    }
    case 'uuid': {
      if (raw === null || raw === '') {
        if (rule.nullable) return null;
        throw bad(`${label} est obligatoire`);
      }
      if (!isUuid(raw)) throw bad(`${label} : identifiant invalide`);
      return raw;
    }
  }
}

/**
 * Valide `body` selon `schema`.
 * - mode `create` : les champs `required` doivent être présents.
 * - mode `update` : seuls les champs fournis sont validés et renvoyés.
 */
export function validate<T>(schema: Schema, body: unknown, mode: 'create' | 'update'): Partial<T> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) throw bad('Corps de requête invalide');
  const input = body as Record<string, unknown>;
  const out: Record<string, unknown> = {};

  for (const [key, rule] of Object.entries(schema)) {
    const present = key in input && input[key] !== undefined;
    if (!present) {
      if (mode === 'create' && rule.required) throw bad(`${rule.label} est obligatoire`);
      continue;
    }
    out[key] = checkValue(rule, input[key]);
  }

  if (mode === 'update' && Object.keys(out).length === 0) throw bad('Aucune modification fournie');
  return out as Partial<T>;
}
