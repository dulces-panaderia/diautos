import type { SupabaseClient } from '@supabase/supabase-js';
import type { DiagnosisHistoryPort, NewDiagnosis } from '../../application/ports';

export class SupabaseDiagnosisRepository implements DiagnosisHistoryPort {
  constructor(private readonly sb: SupabaseClient) {}

  async countSince(since: Date): Promise<number> {
    const { count } = await this.sb
      .from('diagnoses')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since.toISOString());
    return count ?? 0;
  }

  async save(d: NewDiagnosis): Promise<string> {
    const { data, error } = await this.sb
      .from('diagnoses')
      .insert({
        workshop_id: d.workshopId,
        vehicle_id: d.vehicleId,
        created_by: d.createdBy,
        dtc_codes: d.dtcCodes,
        symptom_ids: d.symptomIds,
        odometer: d.odometer,
        ranking: d.ranking,
        explanation: d.explanation,
      })
      .select('id')
      .single();
    if (error) throw error;
    return data.id;
  }
}
