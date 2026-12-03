import type { DiagnoseRequest, DiagnoseResponse } from '../domain/entities';
import { getAccessToken } from './authRepository';

// Local: http://localhost:3001 (npm run api). En Vercel queda vacío: misma URL que la web.
const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

/** Llama a POST /api/diagnose con el token de sesión del usuario. */
export async function requestDiagnosis(input: DiagnoseRequest): Promise<DiagnoseResponse> {
  const token = await getAccessToken();
  if (!token) throw new Error('Tu sesión venció. Volvé a ingresar.');
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/diagnose`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error('No hay conexión con el servidor. Revisá tu internet.');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? 'Error al diagnosticar');
  return json as DiagnoseResponse;
}
