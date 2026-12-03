import type { SupabaseClient } from '@supabase/supabase-js';
import type { VehicleSummary } from '../../domain/entities';
import type { VehiclePort } from '../../application/ports';

export class SupabaseVehicleRepository implements VehiclePort {
  constructor(private readonly sb: SupabaseClient) {}

  async findById(id: string): Promise<VehicleSummary | null> {
    const { data } = await this.sb.from('vehicles').select('id, make, model, year').eq('id', id).maybeSingle();
    return data ?? null;
  }
}
