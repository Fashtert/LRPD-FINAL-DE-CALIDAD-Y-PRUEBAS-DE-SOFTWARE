'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { detectRegressions, qualityGate } = require('../../src/regression');

test('UT-32 detecta regresiones, mejoras y casos nuevos', () => {
  const base = { 'CP-F-01': 'Aprobado', 'CP-F-02': 'Fallido', 'CP-F-03': 'Aprobado' };
  const actual = { 'CP-F-01': 'Fallido', 'CP-F-02': 'Aprobado', 'CP-F-03': 'Aprobado', 'CP-F-04': 'Aprobado' };
  assert.deepEqual(detectRegressions(base, actual), { regresiones: ['CP-F-01'], mejoras: ['CP-F-02'], nuevos: ['CP-F-04'] });
});
test('UT-33 qualityGate aprueba con éxito >= umbral y sin regresiones', () => assert.deepEqual(qualityGate({ tasaExito: 92, regresiones: [] }), { aprobado: true, motivos: [] }));
test('UT-34 qualityGate bloquea por umbral o regresiones', () => {
  const r = qualityGate({ tasaExito: 85, regresiones: ['CP-F-01'] });
  assert.equal(r.aprobado, false); assert.equal(r.motivos.length, 2);
});
