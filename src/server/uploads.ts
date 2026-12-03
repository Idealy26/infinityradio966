import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import { config } from './config.js';
import { HttpError } from './http.js';

const MAX_BYTES = 5 * 1024 * 1024;

const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

/** Vérifie la signature binaire : le Content-Type seul ne suffit pas. */
function sniff(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buf.toString('ascii', 0, 4) === 'GIF8') return 'image/gif';
  return null;
}

export function ensureUploadDir() {
  mkdirSync(config.uploadDir, { recursive: true });
}

/** Corps binaire brut : le navigateur envoie le fichier tel quel (fetch + File). */
export const rawImageBody = express.raw({ type: Object.keys(TYPES), limit: MAX_BYTES });

export async function handleUpload(req: Request, res: Response) {
  const buf = req.body;
  if (!Buffer.isBuffer(buf) || buf.length === 0) {
    throw new HttpError(400, 'Image manquante (JPEG, PNG, WebP ou GIF, 5 Mo max)');
  }
  const type = sniff(buf);
  if (!type) throw new HttpError(400, "Ce fichier n'est pas une image valide");

  const name = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${TYPES[type]}`;
  await writeFile(join(config.uploadDir, name), buf);
  res.status(201).json({ url: `/uploads/${name}` });
}

/** Sert les images envoyées : cache long, pas d'exécution possible. */
export const serveUploads = express.static(config.uploadDir, {
  index: false,
  maxAge: '30d',
  immutable: true,
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'");
  },
});
