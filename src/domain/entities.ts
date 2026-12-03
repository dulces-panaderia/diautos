/** Entidades y tipos del negocio. Sin dependencias de React ni de Supabase. */
export type { RankedFault, DiagnoseRequest, DiagnoseResponse } from '../../shared/diagnosis';
import type { RankedFault } from '../../shared/diagnosis';

export type UserContext = {
  user_id: string;
  full_name: string | null;
  user_status: 'active' | 'suspended';
  is_admin: boolean;
  workshop_id: string | null;
  workshop_name: string | null;
  workshop_status: 'active' | 'suspended' | null;
  role: 'owner' | 'mechanic' | null;
};

export type Vehicle = {
  id: string;
  plate: string;
  make: string;
  model: string;
  year: number | null;
  engine: string | null;
  customers?: { name: string; phone: string | null } | null;
};

export type NewVehicleData = {
  plate: string;
  make: string;
  model: string;
  year: number | null;
  engine: string | null;
  customerName: string | null;
  customerPhone: string | null;
};

/** Fila del listado de "Últimos diagnósticos". */
export type RecentDiagnosis = {
  id: string;
  created_at: string;
  ranking: RankedFault[];
  confirmed_fault_id: number | null;
  vehicles: { plate: string; make: string; model: string } | null;
};

/** Fila del historial de un vehículo. */
export type VehicleDiagnosis = {
  id: string;
  created_at: string;
  dtc_codes: string[];
  ranking: RankedFault[];
  confirmed_fault_id: number | null;
};

export type DiagnosisDetail = {
  id: string;
  created_at: string;
  dtc_codes: string[];
  ranking: RankedFault[];
  explanation: string | null;
  confirmed_fault_id: number | null;
  notes: string | null;
  vehicles: { plate: string; make: string; model: string; year: number | null } | null;
};

export type Symptom = { id: number; name: string };
export type FaultOption = { id: number; name: string };

export type TeamMember = { user_id: string; full_name: string | null; email: string; role: string; status: string };

export type AdminMetrics = {
  workshops_total: number;
  workshops_active: number;
  users_total: number;
  users_active_7d: number;
  diagnoses_total: number;
  diagnoses_7d: number;
  confirmed_total: number;
};
export type AdminWorkshop = { id: string; name: string; status: string; created_at: string; members: number; diagnoses: number };
export type AdminUser = { user_id: string; email: string; full_name: string | null; status: string; last_seen_at: string | null; workshop_name: string | null };
