import { DTC_PATTERN, MAX_DTC_CODES, MAX_SYMPTOMS, type DiagnoseRequest } from '../../shared/diagnosis';
import { AppError } from './errors';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Valida y normaliza el cuerpo del pedido. Lanza AppError 400 si algo no cierra. */
export function parseDiagnoseInput(raw: unknown): DiagnoseRequest {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const vehicleId = String(body.vehicle_id ?? '');
  if (!UUID_RE.test(vehicleId)) throw new AppError(400, 'Vehículo inválido');

  const dtcs = [
    ...new Set(
      (Array.isArray(body.dtc_codes) ? body.dtc_codes : [])
        .map((c: unknown) => String(c).trim().toUpperCase())
        .filter(Boolean),
    ),
  ];
  const badDtc = dtcs.filter((c) => !DTC_PATTERN.test(c));
  if (badDtc.length) throw new AppError(400, `Código OBD-II inválido: ${badDtc.join(', ')}`);

  const symptomIds = [
    ...new Set(
      (Array.isArray(body.symptom_ids) ? body.symptom_ids : [])
        .map(Number)
        .filter((n: number) => Number.isInteger(n) && n > 0),
    ),
  ];
  if (dtcs.length === 0 && symptomIds.length === 0) throw new AppError(400, 'Cargá al menos un código o un síntoma');
  if (dtcs.length > MAX_DTC_CODES || symptomIds.length > MAX_SYMPTOMS) throw new AppError(400, 'Demasiados datos');

  const odometer = body.odometer === null || body.odometer === undefined || body.odometer === '' ? null : Number(body.odometer);
  if (odometer !== null && (!Number.isFinite(odometer) || odometer < 0)) throw new AppError(400, 'Kilometraje inválido');

  return { vehicle_id: vehicleId, dtc_codes: dtcs, symptom_ids: symptomIds, odometer };
}
