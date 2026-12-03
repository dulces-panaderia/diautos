import type { DiagnosisDetail, RecentDiagnosis, VehicleDiagnosis } from '../domain/entities';
import { supabase, unwrap } from './supabaseClient';

export async function listRecent(limit = 10): Promise<RecentDiagnosis[]> {
  const res = await supabase
    .from('diagnoses')
    .select('id, created_at, ranking, confirmed_fault_id, vehicles(plate, make, model)')
    .order('created_at', { ascending: false })
    .limit(limit);
  return (unwrap(res) as unknown as RecentDiagnosis[]) ?? [];
}

export async function listByVehicle(vehicleId: string): Promise<VehicleDiagnosis[]> {
  const res = await supabase
    .from('diagnoses')
    .select('id, created_at, dtc_codes, ranking, confirmed_fault_id')
    .eq('vehicle_id', vehicleId)
    .order('created_at', { ascending: false });
  return (unwrap(res) as unknown as VehicleDiagnosis[]) ?? [];
}

export async function getById(id: string): Promise<DiagnosisDetail | null> {
  const res = await supabase
    .from('diagnoses')
    .select('id, created_at, dtc_codes, ranking, explanation, confirmed_fault_id, notes, vehicles(plate, make, model, year)')
    .eq('id', id)
    .maybeSingle();
  return unwrap(res) as unknown as DiagnosisDetail | null;
}

export async function confirm(diagnosisId: string, faultId: number, notes: string): Promise<void> {
  unwrap(await supabase.rpc('confirm_diagnosis', { p_diagnosis: diagnosisId, p_fault: faultId, p_notes: notes }));
}
