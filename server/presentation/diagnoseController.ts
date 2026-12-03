import type { VercelRequest, VercelResponse } from '@vercel/node';
import { AppError } from '../application/errors';
import { createDiagnoseUseCase } from '../container';
import { applyCors, bearerToken, readJsonBody } from './http';

/** POST /api/diagnose: traduce HTTP <-> caso de uso. No tiene lógica de negocio. */
export async function diagnoseController(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });

  try {
    const token = bearerToken(req);
    if (!token) return res.status(401).json({ error: 'Falta iniciar sesión' });

    const result = await createDiagnoseUseCase(token).execute(readJsonBody(req));
    return res.status(200).json(result);
  } catch (e) {
    if (e instanceof AppError) return res.status(e.status).json({ error: e.message });
    console.error('diagnose', e);
    return res.status(500).json({ error: 'No se pudo generar el diagnóstico. Probá de nuevo.' });
  }
}
