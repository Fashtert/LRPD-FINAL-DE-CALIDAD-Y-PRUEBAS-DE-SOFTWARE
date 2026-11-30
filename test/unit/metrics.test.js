'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const m = require('../../src/metrics');

test('UT-26 successRate 45/50 = 90 %', () => assert.equal(m.successRate(45, 50), 90));
test('UT-27 successRate con 0 ejecutadas = 0', () => assert.equal(m.successRate(0, 0), 0));
test('UT-28 defectRate 3/25 = 0.12', () => { assert.equal(m.defectRate(3, 25), 0.12); assert.equal(m.defectRate(1, 0), 0); });
test('UT-29 average de tres mediciones', () => { assert.equal(m.average([2.1, 2.4, 2.9]), 2.47); assert.equal(m.average([]), 0); });
test('UT-30 classifyQuality respeta la escala del capítulo III', () => {
  const casos = [[100, 'Muy alto'], [90, 'Muy alto'], [89.99, 'Alto'], [80, 'Alto'], [79, 'Medio'], [70, 'Medio'], [65, 'Bajo'], [60, 'Bajo'], [59.9, 'Muy bajo']];
  for (const [p, n] of casos) assert.equal(m.classifyQuality(p), n);
});
test('UT-31 classifyResponse respeta los intervalos de tiempo', () => {
  const casos = [[0.5, 'Respuesta rápida'], [2, 'Respuesta rápida'], [2.01, 'Respuesta aceptable'], [4, 'Respuesta aceptable'], [5, 'Respuesta lenta'], [6, 'Respuesta lenta'], [6.1, 'Respuesta crítica']];
  for (const [s, n] of casos) assert.equal(m.classifyResponse(s), n);
});
