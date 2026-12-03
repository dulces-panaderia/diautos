import assert from 'node:assert/strict';
import { DiagnoseUseCase, type DiagnoseDeps } from './diagnoseUseCase';
import { AppError } from './errors';
import type { NewDiagnosis } from './ports';
import type { KB } from '../domain/knowledge';

const VEHICLE_ID = '11111111-1111-4111-8111-111111111111';

const kb: KB = {
  faults: [
    { id: 1, name: 'Bujías', system: 'Encendido', description: null },
    { id: 2, name: 'Bobina', system: 'Encendido', description: null },
  ],
  dtcFault: [
    { dtc: 'P0300', fault_id: 1, weight: 6 },
    { dtc: 'P0300', fault_id: 2, weight: 3 },
  ],
  symptomFault: [],
  learning: [],
  tests: [{ fault_id: 1, description: 'Revisar bujías', difficulty: 1 }],
  dtcDescriptions: { P0300: 'Fallo de encendido' },
  symptomNames: {},
};

function makeDeps(over: Partial<DiagnoseDeps> = {}) {
  const saved: NewDiagnosis[] = [];
  const deps: DiagnoseDeps = {
    identity: { resolve: async () => ({ userId: 'u1', workshopId: 'w1' }) },
    vehicles: { findById: async (id) => (id === VEHICLE_ID ? { id, make: 'Ford', model: 'Fiesta', year: 2015 } : null) },
    knowledge: { load: async () => kb },
    history: {
      countSince: async () => 0,
      save: async (d) => (saved.push(d), 'diag-1'),
    },
    explainer: { explain: async () => null },
    dailyLlmLimit: 100,
    ...over,
  };
  return { deps, saved };
}

const input = { vehicle_id: VEHICLE_ID, dtc_codes: ['p0300'], symptom_ids: [], odometer: null };

async function rejectsWith(p: Promise<unknown>, status: number) {
  await assert.rejects(p, (e) => e instanceof AppError && e.status === status);
}

(async () => {
  // 1) Camino feliz sin IA: ranking del motor + explicación automática + guardado
  let { deps, saved } = makeDeps();
  let r = await new DiagnoseUseCase(deps).execute(input);
  assert.equal(r.id, 'diag-1');
  assert.equal(r.ranking[0].fault_id, 1);
  assert.equal(r.ai, false);
  assert.match(r.explanation, /Bujías/);
  assert.deepEqual(saved[0].dtcCodes, ['P0300']); // normalizado a mayúsculas
  assert.equal(saved[0].workshopId, 'w1');

  // 2) Con IA disponible: se usa su texto
  ({ deps } = makeDeps({ explainer: { explain: async () => 'Texto de IA' } }));
  r = await new DiagnoseUseCase(deps).execute(input);
  assert.equal(r.explanation, 'Texto de IA');
  assert.equal(r.ai, true);

  // 3) Tope diario superado: no se llama a la IA
  let called = false;
  ({ deps } = makeDeps({
    history: { countSince: async () => 100, save: async () => 'x' },
    explainer: { explain: async () => ((called = true), 'IA') },
  }));
  r = await new DiagnoseUseCase(deps).execute(input);
  assert.equal(called, false);
  assert.equal(r.ai, false);

  // 4) Errores esperados
  ({ deps } = makeDeps());
  await rejectsWith(new DiagnoseUseCase(deps).execute({ ...input, vehicle_id: 'no-es-uuid' }), 400);
  await rejectsWith(new DiagnoseUseCase(deps).execute({ ...input, dtc_codes: ['XYZ'] }), 400);
  await rejectsWith(new DiagnoseUseCase(deps).execute({ ...input, dtc_codes: [] }), 400);
  await rejectsWith(new DiagnoseUseCase(deps).execute({ ...input, odometer: -5 }), 400);
  await rejectsWith(new DiagnoseUseCase(deps).execute({ ...input, vehicle_id: '22222222-2222-4222-8222-222222222222' }), 404);

  // 5) Sin permisos: ni siquiera se valida lo demás
  ({ deps } = makeDeps({ identity: { resolve: async () => { throw new AppError(403, 'suspendido'); } } }));
  await rejectsWith(new DiagnoseUseCase(deps).execute(input), 403);

  console.log('use case OK');
})();
