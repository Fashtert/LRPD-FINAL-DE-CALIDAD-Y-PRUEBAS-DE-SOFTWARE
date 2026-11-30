'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parsePrice, redondear } = require('../../src/pricing');

test('UT-01 parsePrice convierte "S/ 12.90" a 12.9', () => assert.equal(parsePrice('S/ 12.90'), 12.9));
test('UT-02 parsePrice admite separador de miles', () => assert.equal(parsePrice('S/ 1,234.50'), 1234.5));
test('UT-03 parsePrice rechaza formato inválido', () => assert.throws(() => parsePrice('doce soles'), RangeError));
test('UT-04 parsePrice rechaza tipos no textuales', () => assert.throws(() => parsePrice(12.9), TypeError));
test('UT-05 redondear evita errores de coma flotante', () => { assert.equal(redondear(0.1 + 0.2), 0.3); assert.equal(redondear(1.005), 1.01); });
