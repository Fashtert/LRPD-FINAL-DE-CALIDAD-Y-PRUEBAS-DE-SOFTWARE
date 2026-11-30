'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeTerm, isValidTerm, filterProducts } = require('../../src/search');

const data = [
  { id: 1, categoria: 'Lácteos', precio: 4.5, stock: 5 },
  { id: 2, categoria: 'Lácteos', precio: 12, stock: 0 },
  { id: 3, categoria: 'Abarrotes', precio: 8, stock: 7 },
];
test('UT-19 normalizeTerm quita tildes, mayúsculas y espacios', () => assert.equal(normalizeTerm('  LÁCTEOS   Gloria '), 'lacteos gloria'));
test('UT-20 normalizeTerm devuelve vacío si no es texto', () => assert.equal(normalizeTerm(null), ''));
test('UT-21 isValidTerm rechaza vacío y 1 carácter (CP-F-03)', () => { assert.equal(isValidTerm(''), false); assert.equal(isValidTerm('a'), false); });
test('UT-22 isValidTerm acepta 2 a 80 caracteres (valores límite)', () => {
  assert.equal(isValidTerm('ab'), true); assert.equal(isValidTerm('a'.repeat(80)), true); assert.equal(isValidTerm('a'.repeat(81)), false);
});
test('UT-23 filterProducts por categoría (CP-F-04)', () => assert.deepEqual(filterProducts(data, { categoria: 'Lácteos' }).map((p) => p.id), [1, 2]));
test('UT-24 filterProducts por precio y disponibilidad', () => assert.deepEqual(filterProducts(data, { precioMax: 10, soloDisponibles: true }).map((p) => p.id), [1, 3]));
test('UT-25 sin filtros devuelve todo (CP-F-05)', () => assert.equal(filterProducts(data).length, 3));
test('UT-38 filterProducts incluye el precio igual al máximo (valor límite)', () => assert.deepEqual(filterProducts(data, { precioMax: 8 }).map((p) => p.id), [1, 3]));
