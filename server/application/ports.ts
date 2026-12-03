/**
 * Puertos: lo que el caso de uso NECESITA del mundo exterior.
 * La capa de infraestructura los implementa (Supabase, Anthropic, etc.).
 */
import type { Identity, VehicleSummary } from '../domain/entities';
import type { ExplanationContext } from '../domain/explanation';
import type { KB } from '../domain/knowledge';
import type { RankedFault } from '../../shared/diagnosis';

/** Quién es el usuario que hace el pedido. Lanza AppError 401/403 si no corresponde. */
export interface IdentityPort {
  resolve(): Promise<Identity>;
}

export interface VehiclePort {
  findById(id: string): Promise<VehicleSummary | null>;
}

export interface KnowledgePort {
  load(query: { dtcs: string[]; symptomIds: number[]; make: string }): Promise<KB>;
}

export type NewDiagnosis = {
  workshopId: string;
  vehicleId: string;
  createdBy: string;
  dtcCodes: string[];
  symptomIds: number[];
  odometer: number | null;
  ranking: RankedFault[];
  explanation: string;
};

export interface DiagnosisHistoryPort {
  countSince(since: Date): Promise<number>;
  save(diagnosis: NewDiagnosis): Promise<string>;
}

/** Redacta la explicación con IA. Devuelve null si no hay IA disponible o falla. */
export interface ExplainerPort {
  explain(ctx: ExplanationContext): Promise<string | null>;
}
