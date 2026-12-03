import assert from 'node:assert/strict';
import { rank } from './engine';
import type { KB } from './knowledge';

const kb: KB = {
  faults: [
    { id: 1, name: 'Bujías', system: 'Encendido', description: null },
    { id: 2, name: 'Bobina', system: 'Encendido', description: null },
    { id: 3, name: 'Inyector', system: 'Combustible', description: null },
  ],
  dtcFault: [
    { dtc: 'P0300', fault_id: 1, weight: 6 },
    { dtc: 'P0300', fault_id: 2, weight: 5 },
    { dtc: 'P0300', fault_id: 3, weight: 3 },
  ],
  symptomFault: [
    { symptom_id: 1, fault_id: 3, weight: 4 },
    { symptom_id: 1, fault_id: 1, weight: 1 },
  ],
  learning: [],
  tests: [
    { fault_id: 1, description: 'Revisar bujías', difficulty: 1 },
    { fault_id: 1, description: 'Medir luz de electrodo', difficulty: 2 },
  ],
  dtcDescriptions: { P0300: 'Fallo de encendido' },
  symptomNames: { 1: 'Ralentí inestable' },
};

// 1) Solo codigo: gana la falla con mas peso y suma ~100
let r = rank({ dtcs: ['P0300'], symptomIds: [] }, kb);
assert.equal(r.ranking[0].fault_id, 1);
assert.ok(Math.abs(r.ranking.reduce((a, b) => a + b.probability, 0) - 100) < 0.5);
assert.equal(r.ranking[0].tests.length, 2);

// 2) Un sintoma puede dar vuelta el ranking
r = rank({ dtcs: ['P0300'], symptomIds: [1] }, kb);
console.log('con sintoma:', r.ranking.map((x) => `${x.name} ${x.probability}%`).join(' | '));
assert.equal(r.ranking[0].fault_id, 3);

// 3) El aprendizaje mueve la probabilidad
const before = rank({ dtcs: ['P0300'], symptomIds: [] }, kb).ranking.find((x) => x.fault_id === 3)!.probability;
const after = rank({ dtcs: ['P0300'], symptomIds: [] }, { ...kb, learning: [{ dtc: 'P0300', fault_id: 3, confirmations: 10 }] }).ranking.find((x) => x.fault_id === 3)!.probability;
assert.ok(after > before, `esperaba que suba: ${before} -> ${after}`);

// 4) Codigo desconocido
r = rank({ dtcs: ['P9999'], symptomIds: [] }, kb);
assert.deepEqual(r.unknown_dtcs, ['P9999']);
assert.equal(r.ranking.length, 0);

console.log('engine OK');
