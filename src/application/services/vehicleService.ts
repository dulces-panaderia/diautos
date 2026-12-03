import * as vehicleRepository from '../../data/vehicleRepository';
import type { UserContext, Vehicle } from '../../domain/entities';
import { validateVehicleForm, type VehicleForm } from '../../domain/rules';

export const listVehicles = (): Promise<Vehicle[]> => vehicleRepository.list();

export const getVehicle = (id: string): Promise<Vehicle | null> => vehicleRepository.getById(id);

/** Valida el formulario y da de alta el vehículo (y el cliente, si se cargó). Devuelve el id del vehículo. */
export async function registerVehicle(form: VehicleForm, ctx: UserContext | null): Promise<string> {
  const v = validateVehicleForm(form);
  if (!v.ok) throw new Error(v.error);
  if (!ctx?.workshop_id) throw new Error('No pertenecés a un taller.');
  try {
    return await vehicleRepository.create(ctx.workshop_id, v.value);
  } catch (e: any) {
    throw new Error(e.code === '23505' ? 'Ya existe un vehículo con esa patente en tu taller.' : e.message);
  }
}
