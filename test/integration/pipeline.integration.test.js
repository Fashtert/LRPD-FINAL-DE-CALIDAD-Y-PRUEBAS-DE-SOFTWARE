'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { detectRegressions, qualityGate } = require('../../src/regression');
const { successRate, classifyQuality } = require('../../src/metrics');

test('IT-09 puerta de calidad integra métricas y regresiones', () => {
  const base = { a: 'Aprobado', b: 'Aprobado', c: 'Aprobado', d: 'Aprobado', e: 'Aprobado', f: 'Aprobado', g: 'Aprobado', h: 'Aprobado', i: 'Aprobado', j: 'Aprobado' };
  const ok = { ...base };
  const r1 = detectRegressions(base, ok);
  const tasa1 = successRate(Object.values(ok).filter((s) => s === 'Aprobado').length, 10);
  assert.equal(qualityGate({ tasaExito: tasa1, regresiones: r1.regresiones }).aprobado, true);
  assert.equal(classifyQuality(tasa1), 'Muy alto');

  const mal = { ...base, c: 'Fallido' };
  const r2 = detectRegressions(base, mal);
  const tasa2 = successRate(Object.values(mal).filter((s) => s === 'Aprobado').length, 10);
  const g = qualityGate({ tasaExito: tasa2, regresiones: r2.regresiones });
  assert.equal(tasa2, 90); assert.equal(g.aprobado, false); assert.match(g.motivos[0], /Regresiones: c/);
});
