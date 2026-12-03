/** Entrada de Vercel Functions: POST /api/diagnose. Toda la lógica vive en server/. */
import { diagnoseController } from '../server/presentation/diagnoseController';

// La explicación con IA puede tardar hasta 20 s; se deja margen.
export const config = { maxDuration: 30 };

export default diagnoseController;
