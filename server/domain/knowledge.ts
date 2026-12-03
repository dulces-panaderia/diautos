/** Base de conocimiento: las filas que necesita el motor para decidir. */

export type Fault = { id: number; name: string; system: string | null; description: string | null };
export type DtcFault = { dtc: string; fault_id: number; weight: number };
export type SymptomFault = { symptom_id: number; fault_id: number; weight: number };
export type Learning = { dtc: string; fault_id: number; confirmations: number };
export type TestRow = { fault_id: number; description: string; difficulty: number };

export type KB = {
  faults: Fault[];
  dtcFault: DtcFault[];
  symptomFault: SymptomFault[];
  learning: Learning[];
  tests: TestRow[];
  dtcDescriptions: Record<string, string>;
  symptomNames: Record<number, string>;
};
