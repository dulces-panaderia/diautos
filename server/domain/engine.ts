/**
 * Motor de reglas (puro, sin red): rankea las fallas mas probables.
 *
 * Modelo: Naive Bayes simple con prior uniforme y suavizado.
 *   - Cada evidencia (codigo OBD-II o sintoma) reparte su probabilidad entre las fallas candidatas
 *     segun sus pesos:  p(f | evidencia) = (peso(f) + EPS) / (suma de pesos + EPS * N)
 *   - score(f) = producto de las p de todas las evidencias; probabilidad = score / suma(scores)
 *   - Para los codigos, peso = peso inicial (seed) + LEARN_FACTOR * confirmaciones de talleres
 *     (aprendizaje global anonimo de esa marca). Asi el sistema mejora con el uso.
 */

import type { RankedFault } from '../../shared/diagnosis';
import type { Fault, KB } from './knowledge';

export type RankResult = { ranking: RankedFault[]; unknown_dtcs: string[] };

export const EPS = 0.05;
export const LEARN_FACTOR = 1;
export const TOP_N = 5;

export function rank(input: { dtcs: string[]; symptomIds: number[] }, kb: KB): RankResult {
  const { dtcs, symptomIds } = input;
  const unknown_dtcs = dtcs.filter((d) => !(d in kb.dtcDescriptions));

  // peso(dtc, falla) = seed + aprendizaje
  const dtcWeights = new Map<string, Map<number, number>>();
  for (const d of dtcs) dtcWeights.set(d, new Map());
  for (const r of kb.dtcFault) {
    const m = dtcWeights.get(r.dtc);
    if (m) m.set(r.fault_id, (m.get(r.fault_id) ?? 0) + Number(r.weight));
  }
  for (const r of kb.learning) {
    const m = dtcWeights.get(r.dtc);
    if (m) m.set(r.fault_id, (m.get(r.fault_id) ?? 0) + LEARN_FACTOR * r.confirmations);
  }
  const symWeights = new Map<number, Map<number, number>>();
  for (const s of symptomIds) symWeights.set(s, new Map());
  for (const r of kb.symptomFault) {
    const m = symWeights.get(r.symptom_id);
    if (m) m.set(r.fault_id, (m.get(r.fault_id) ?? 0) + Number(r.weight));
  }

  // fallas candidatas
  const candidates = new Set<number>();
  for (const m of dtcWeights.values()) for (const f of m.keys()) candidates.add(f);
  for (const m of symWeights.values()) for (const f of m.keys()) candidates.add(f);
  if (candidates.size === 0) return { ranking: [], unknown_dtcs };

  const n = candidates.size;
  const scores = new Map<number, number>();
  for (const f of candidates) scores.set(f, 1);

  const apply = (weights: Map<number, number>) => {
    let total = 0;
    for (const f of candidates) total += weights.get(f) ?? 0;
    const denom = total + EPS * n;
    for (const f of candidates) {
      scores.set(f, (scores.get(f) as number) * (((weights.get(f) ?? 0) + EPS) / denom));
    }
  };
  for (const m of dtcWeights.values()) apply(m);
  for (const m of symWeights.values()) apply(m);

  const sum = [...scores.values()].reduce((a, b) => a + b, 0);
  const faultById = new Map(kb.faults.map((f) => [f.id, f]));

  const ranked = [...candidates]
    .filter((id) => faultById.has(id))
    .map((id) => {
      const fault = faultById.get(id) as Fault;
      const evidence: string[] = [];
      for (const [d, m] of dtcWeights) if ((m.get(id) ?? 0) > 0) evidence.push(`${d}: ${kb.dtcDescriptions[d] ?? 'código'}`);
      for (const [s, m] of symWeights) if ((m.get(id) ?? 0) > 0) evidence.push(kb.symptomNames[s] ?? `Síntoma ${s}`);
      const tests = kb.tests
        .filter((t) => t.fault_id === id)
        .sort((a, b) => a.difficulty - b.difficulty)
        .slice(0, 3)
        .map((t) => ({ description: t.description, difficulty: t.difficulty }));
      return {
        fault_id: id,
        name: fault.name,
        system: fault.system,
        description: fault.description,
        probability: Math.round(((scores.get(id) as number) / sum) * 1000) / 10,
        evidence,
        tests,
      };
    })
    .sort((a, b) => b.probability - a.probability)
    .slice(0, TOP_N);

  return { ranking: ranked, unknown_dtcs };
}
