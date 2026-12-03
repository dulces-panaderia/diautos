import type { DiagnoseResponse } from '../../shared/diagnosis';
import { rank } from '../domain/engine';
import { fallbackExplanation, type ExplanationContext } from '../domain/explanation';
import { parseDiagnoseInput } from './diagnoseInput';
import { AppError } from './errors';
import type { DiagnosisHistoryPort, ExplainerPort, IdentityPort, KnowledgePort, VehiclePort } from './ports';

const DAY_MS = 24 * 3600 * 1000;

export type DiagnoseDeps = {
  identity: IdentityPort;
  vehicles: VehiclePort;
  knowledge: KnowledgePort;
  history: DiagnosisHistoryPort;
  explainer: ExplainerPort;
  /** Tope diario de explicaciones con IA por taller (control de costos). */
  dailyLlmLimit: number;
};

/** Caso de uso: generar un diagnóstico y guardarlo en el historial del vehículo. */
export class DiagnoseUseCase {
  constructor(private readonly deps: DiagnoseDeps) {}

  async execute(rawInput: unknown): Promise<DiagnoseResponse> {
    const { identity, vehicles, knowledge, history, explainer, dailyLlmLimit } = this.deps;

    // 1) Quién es y a qué taller pertenece (lanza 401/403)
    const who = await identity.resolve();

    // 2) Datos de entrada válidos (lanza 400)
    const input = parseDiagnoseInput(rawInput);
    const dtcs = input.dtc_codes;
    const symptomIds = input.symptom_ids;

    // 3) El vehículo (la base garantiza que sea de este taller)
    const vehicle = await vehicles.findById(input.vehicle_id);
    if (!vehicle) throw new AppError(404, 'Vehículo no encontrado');

    // 4) Base de conocimiento relevante + motor de reglas (el motor decide)
    const kb = await knowledge.load({ dtcs, symptomIds, make: vehicle.make });
    const { ranking, unknown_dtcs } = rank({ dtcs, symptomIds }, kb);

    // 5) IA (solo explica), con tope diario; si no hay IA, explicación automática
    const explainCtx: ExplanationContext = {
      vehicle: { make: vehicle.make, model: vehicle.model, year: vehicle.year },
      dtcs: dtcs.map((c) => ({ code: c, description: kb.dtcDescriptions[c] ?? 'sin descripción en la base' })),
      symptoms: symptomIds.map((id) => kb.symptomNames[id]).filter(Boolean),
      ranking,
    };
    const usedToday = await history.countSince(new Date(Date.now() - DAY_MS));
    const aiText = usedToday < dailyLlmLimit ? await explainer.explain(explainCtx) : null;
    const explanation = aiText ?? fallbackExplanation(explainCtx);

    // 6) Historial del vehículo
    const id = await history.save({
      workshopId: who.workshopId,
      vehicleId: vehicle.id,
      createdBy: who.userId,
      dtcCodes: dtcs,
      symptomIds,
      odometer: input.odometer,
      ranking,
      explanation,
    });

    return { id, ranking, explanation, unknown_dtcs, ai: Boolean(aiText) };
  }
}
