import type { SupabaseClient } from '@supabase/supabase-js';
import type { KB } from '../../domain/knowledge';
import type { KnowledgePort } from '../../application/ports';

/** Carga solo la porción de la base de conocimiento que corresponde a los códigos y síntomas pedidos. */
export class SupabaseKnowledgeRepository implements KnowledgePort {
  constructor(private readonly sb: SupabaseClient) {}

  async load({ dtcs, symptomIds, make }: { dtcs: string[]; symptomIds: number[]; make: string }): Promise<KB> {
    const sb = this.sb;
    const [dtcFault, symFault, learning, dtcRows, symRows] = await Promise.all([
      dtcs.length ? sb.from('kb_dtc_fault').select('dtc, fault_id, weight').in('dtc', dtcs) : { data: [] },
      symptomIds.length ? sb.from('kb_symptom_fault').select('symptom_id, fault_id, weight').in('symptom_id', symptomIds) : { data: [] },
      dtcs.length ? sb.rpc('get_learning', { p_dtcs: dtcs, p_make: make }) : { data: [] },
      dtcs.length ? sb.from('kb_dtc').select('code, description').in('code', dtcs) : { data: [] },
      symptomIds.length ? sb.from('kb_symptoms').select('id, name').in('id', symptomIds) : { data: [] },
    ]);

    const faultIds = [
      ...new Set([
        ...(dtcFault.data ?? []).map((r: any) => r.fault_id),
        ...(symFault.data ?? []).map((r: any) => r.fault_id),
        ...(learning.data ?? []).map((r: any) => r.fault_id),
      ]),
    ];
    const [faults, tests] = faultIds.length
      ? await Promise.all([
          sb.from('kb_faults').select('id, name, system, description').in('id', faultIds),
          sb.from('kb_tests').select('fault_id, description, difficulty').in('fault_id', faultIds),
        ])
      : [{ data: [] }, { data: [] }];

    return {
      faults: (faults.data ?? []) as KB['faults'],
      dtcFault: (dtcFault.data ?? []) as KB['dtcFault'],
      symptomFault: (symFault.data ?? []) as KB['symptomFault'],
      learning: (learning.data ?? []) as KB['learning'],
      tests: (tests.data ?? []) as KB['tests'],
      dtcDescriptions: Object.fromEntries((dtcRows.data ?? []).map((r: any) => [r.code, r.description])),
      symptomNames: Object.fromEntries((symRows.data ?? []).map((r: any) => [r.id, r.name])),
    };
  }
}
