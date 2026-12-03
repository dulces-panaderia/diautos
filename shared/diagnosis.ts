/**
 * Contrato compartido entre la app (src/) y la API (server/).
 * Solo tipos y constantes puras: no depende de React, Supabase ni Node.
 */

/** Código OBD-II: una letra P, C, B o U seguida de 4 dígitos hexadecimales. */
export const DTC_PATTERN = /^[PCBU][0-9A-F]{4}$/;

export const MAX_DTC_CODES = 10;
export const MAX_SYMPTOMS = 20;

export type RankedFault = {
  fault_id: number;
  name: string;
  system: string | null;
  description: string | null;
  /** 0 a 100 */
  probability: number;
  evidence: string[];
  tests: { description: string; difficulty: number }[];
};

export type DiagnoseRequest = {
  vehicle_id: string;
  dtc_codes: string[];
  symptom_ids: number[];
  odometer: number | null;
};

export type DiagnoseResponse = {
  id: string;
  ranking: RankedFault[];
  explanation: string;
  unknown_dtcs: string[];
  ai: boolean;
};
