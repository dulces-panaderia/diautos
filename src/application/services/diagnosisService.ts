import { requestDiagnosis } from '../../data/diagnoseApi';
import * as diagnosisRepository from '../../data/diagnosisRepository';
import * as knowledgeRepository from '../../data/knowledgeRepository';
import type { DiagnoseResponse, DiagnosisDetail, FaultOption, RecentDiagnosis, Symptom, VehicleDiagnosis } from '../../domain/entities';
import { parseOdometer } from '../../domain/rules';

export const listRecentDiagnoses = (): Promise<RecentDiagnosis[]> => diagnosisRepository.listRecent();

export const listVehicleDiagnoses = (vehicleId: string): Promise<VehicleDiagnosis[]> => diagnosisRepository.listByVehicle(vehicleId);

/** Diagnóstico + nombre de la falla confirmada (si ya se confirmó). Lanza si no existe. */
export async function getDiagnosis(id: string): Promise<{ diagnosis: DiagnosisDetail; confirmedFaultName: string | null }> {
  const diagnosis = await diagnosisRepository.getById(id);
  if (!diagnosis) throw new Error('Diagnóstico no encontrado');
  const confirmedFaultName = diagnosis.confirmed_fault_id ? await knowledgeRepository.getFaultName(diagnosis.confirmed_fault_id).catch(() => null) : null;
  return { diagnosis, confirmedFaultName };
}

export const confirmDiagnosis = (id: string, faultId: number, notes: string): Promise<void> => diagnosisRepository.confirm(id, faultId, notes);

export const listSymptoms = (): Promise<Symptom[]> => knowledgeRepository.listSymptoms();

export const listFaults = (): Promise<FaultOption[]> => knowledgeRepository.listFaults();

export const describeCodes = (codes: string[]): Promise<Record<string, string>> => knowledgeRepository.getDtcDescriptions(codes);

/** Valida los datos del asistente y pide el diagnóstico a la API. Devuelve el id del diagnóstico guardado. */
export async function runDiagnosis(input: { vehicleId: string; codes: string[]; symptomIds: number[]; odometerText: string }): Promise<DiagnoseResponse> {
  if (input.codes.length === 0 && input.symptomIds.length === 0) throw new Error('Cargá al menos un código o un síntoma.');
  const km = parseOdometer(input.odometerText);
  if (!km.ok) throw new Error(km.error);
  return requestDiagnosis({ vehicle_id: input.vehicleId, dtc_codes: input.codes, symptom_ids: input.symptomIds, odometer: km.value });
}
