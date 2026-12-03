import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getConfig } from '../infrastructure/config';

/** Aplica CORS. Devuelve true si ya respondió (pedido OPTIONS) y no hay que seguir. */
export function applyCors(req: VercelRequest, res: VercelResponse): boolean {
  res.setHeader('Access-Control-Allow-Origin', getConfig().allowedOrigin);
  res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export function bearerToken(req: VercelRequest): string | null {
  const h = req.headers.authorization;
  return h && h.startsWith('Bearer ') ? h.slice(7) : null;
}

/** El cuerpo puede llegar como texto o como objeto ya parseado. */
export function readJsonBody(req: VercelRequest): unknown {
  if (typeof req.body !== 'string') return req.body ?? {};
  try {
    return JSON.parse(req.body);
  } catch {
    return {};
  }
}
