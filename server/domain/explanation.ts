import type { RankedFault } from '../../shared/diagnosis';

/** Datos que se le pasan al redactor de la explicación (con o sin IA). */
export type ExplanationContext = {
  vehicle: { make: string; model: string; year: number | null };
  dtcs: { code: string; description: string }[];
  symptoms: string[];
  ranking: RankedFault[];
};

/** Explicación sin IA: siempre disponible como respaldo. */
export function fallbackExplanation(ctx: ExplanationContext): string {
  if (ctx.ranking.length === 0) {
    return 'No encontré fallas en la base de conocimiento para estos datos. Probá agregar más síntomas o revisá el código ingresado.';
  }
  const top = ctx.ranking[0];
  const second = ctx.ranking[1];
  let t = `Con los datos cargados, lo más probable es: ${top.name} (${top.probability}%).`;
  if (second) t += ` Como segunda opción aparece ${second.name} (${second.probability}%).`;
  if (top.tests.length) t += ` Para confirmarlo, empezá por: ${top.tests[0].description.toLowerCase()}.`;
  t += ' Es una sugerencia: confirmala con pruebas antes de cambiar piezas.';
  return t;
}
