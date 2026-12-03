/** Reglas de negocio puras del frontend (validaciones y formatos). */
import { DTC_PATTERN } from '../../shared/diagnosis';
import type { NewVehicleData, Vehicle } from './entities';

/** Separa lo que el mecánico escribió en códigos válidos (únicos, en mayúsculas) y no válidos. */
export function parseDtcInput(text: string): { valid: string[]; invalid: string[] } {
  const parts = text.toUpperCase().split(/[\s,;]+/).filter(Boolean);
  return {
    valid: parts.filter((p) => DTC_PATTERN.test(p)),
    invalid: parts.filter((p) => !DTC_PATTERN.test(p)),
  };
}

export const normalizePlate = (plate: string) => plate.trim().toUpperCase().replace(/\s+/g, '');

export type VehicleForm = { plate: string; make: string; model: string; year: string; engine: string; customer: string; phone: string };

export function validateVehicleForm(f: VehicleForm): { ok: true; value: NewVehicleData } | { ok: false; error: string } {
  const plate = normalizePlate(f.plate);
  if (!plate || !f.make.trim() || !f.model.trim()) return { ok: false, error: 'Patente, marca y modelo son obligatorios.' };
  const year = f.year ? Number(f.year) : null;
  if (year !== null && (!Number.isInteger(year) || year < 1980 || year > 2100)) return { ok: false, error: 'El año no es válido.' };
  return {
    ok: true,
    value: {
      plate,
      make: f.make.trim(),
      model: f.model.trim(),
      year,
      engine: f.engine.trim() || null,
      customerName: f.customer.trim() || null,
      customerPhone: f.phone.trim() || null,
    },
  };
}

/** Kilometraje opcional: vacío = null; si hay texto tiene que ser un número >= 0. */
export function parseOdometer(text: string): { ok: true; value: number | null } | { ok: false; error: string } {
  if (!text.trim()) return { ok: true, value: null };
  const km = Number(text);
  if (!Number.isFinite(km) || km < 0) return { ok: false, error: 'El kilometraje no es válido.' };
  return { ok: true, value: km };
}

export function filterVehicles(list: Vehicle[], query: string, includeCustomer = false): Vehicle[] {
  const t = query.trim().toLowerCase();
  if (!t) return list;
  return list.filter((v) => `${v.plate} ${v.make} ${v.model}${includeCustomer ? ` ${v.customers?.name ?? ''}` : ''}`.toLowerCase().includes(t));
}

/** Dificultad de una prueba (1 a 3) como puntos y como texto. */
export const difficultyDots = (n: number) => '●'.repeat(n) + '○'.repeat(3 - n);
export const difficultyLabel = ['', 'fácil', 'media', 'avanzada'];
