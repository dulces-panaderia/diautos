import type { NewVehicleData, Vehicle } from '../domain/entities';
import { supabase, unwrap } from './supabaseClient';

const COLUMNS = 'id, plate, make, model, year, engine, customers(name, phone)';

export async function list(limit = 300): Promise<Vehicle[]> {
  const res = await supabase.from('vehicles').select(COLUMNS).order('created_at', { ascending: false }).limit(limit);
  return (unwrap(res) as unknown as Vehicle[]) ?? [];
}

export async function getById(id: string): Promise<Vehicle | null> {
  return unwrap(await supabase.from('vehicles').select(COLUMNS).eq('id', id).maybeSingle()) as unknown as Vehicle | null;
}

/** Crea (opcionalmente) al cliente y luego el vehículo. Devuelve el id del vehículo. */
export async function create(workshopId: string, v: NewVehicleData): Promise<string> {
  let customerId: string | null = null;
  if (v.customerName) {
    const c = unwrap(
      await supabase.from('customers').insert({ workshop_id: workshopId, name: v.customerName, phone: v.customerPhone }).select('id').single(),
    );
    customerId = c!.id;
  }
  const row = unwrap(
    await supabase
      .from('vehicles')
      .insert({ workshop_id: workshopId, customer_id: customerId, plate: v.plate, make: v.make, model: v.model, year: v.year, engine: v.engine })
      .select('id')
      .single(),
  );
  return row!.id;
}
