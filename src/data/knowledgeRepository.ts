import type { FaultOption, Symptom } from '../domain/entities';
import { supabase, unwrap } from './supabaseClient';

export async function listSymptoms(): Promise<Symptom[]> {
  return unwrap(await supabase.from('kb_symptoms').select('id, name').order('id')) ?? [];
}

/** Descripción de cada código conocido. Los códigos que no están en la base no aparecen. */
export async function getDtcDescriptions(codes: string[]): Promise<Record<string, string>> {
  const rows = unwrap<{ code: string; description: string }[]>(await supabase.from('kb_dtc').select('code, description').in('code', codes)) ?? [];
  return Object.fromEntries(rows.map((r) => [r.code, r.description]));
}

export async function listFaults(): Promise<FaultOption[]> {
  return unwrap(await supabase.from('kb_faults').select('id, name').order('name')) ?? [];
}

export async function getFaultName(id: number): Promise<string | null> {
  return unwrap(await supabase.from('kb_faults').select('name').eq('id', id).maybeSingle())?.name ?? null;
}
