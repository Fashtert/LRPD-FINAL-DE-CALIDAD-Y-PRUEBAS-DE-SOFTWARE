'use strict';
const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { Cart } = require('../../src/cart');

const leche = { id: 'P1', nombre: 'Leche 1L', precio: 4.5, stock: 10, categoria: 'Lácteos' };
const arroz = { id: 'P2', nombre: 'Arroz 5kg', precio: 21.9, stock: 3, categoria: 'Abarrotes' };
const agotado = { id: 'P3', nombre: 'Aceite', precio: 9.9, stock: 0, categoria: 'Abarrotes' };

describe('Cart', () => {
  let c;
  beforeEach(() => { c = new Cart(); });

  test('UT-06 agrega un producto disponible (CP-F-07)', () => { assert.equal(c.add(leche), 1); assert.equal(c.count(), 1); });
  test('UT-07 acumula cantidades del mismo producto', () => { c.add(leche, 2); assert.equal(c.add(leche, 3), 5); });
  test('UT-08 limita la cantidad al stock disponible (CP-F-11)', () => assert.equal(c.add(arroz, 10), 3));
  test('UT-09 limita la cantidad al máximo por producto', () => { const g = new Cart(5); assert.equal(g.add(leche, 9), 5); });
  test('UT-10 rechaza producto sin stock', () => assert.throws(() => c.add(agotado), /sin stock/));
  test('UT-11 rechaza cantidad cero, negativa o decimal', () => {
    for (const q of [0, -1, 1.5]) assert.throws(() => c.add(leche, q), RangeError);
  });
  test('UT-12 rechaza producto inválido', () => { assert.throws(() => c.add(null), /inválido/); assert.throws(() => c.add({}), /inválido/); });
  test('UT-13 modifica cantidad y subtotal (CP-F-08, CP-F-14)', () => {
    c.add(leche, 2); c.update('P1', 4);
    assert.equal(c.subtotal('P1'), 18);
  });
  test('UT-14 update con cantidad 0 elimina el producto', () => { c.add(leche); c.update('P1', 0); assert.ok(c.isEmpty()); });
  test('UT-15 update valida cantidad y existencia', () => {
    c.add(leche);
    assert.throws(() => c.update('NOPE', 1), /no está/);
    assert.throws(() => c.update('P1', -2), RangeError);
    assert.throws(() => c.update('P1', 1.2), RangeError);
  });
  test('UT-16 update respeta el límite de stock', () => { c.add(arroz); assert.equal(c.update('P2', 99), 3); });
  test('UT-17 elimina producto y recalcula total (CP-F-09)', () => {
    c.add(leche, 2); c.add(arroz, 1);
    assert.equal(c.total(), 30.9);
    c.remove('P1');
    assert.equal(c.total(), 21.9);
  });
  test('UT-18 carrito vacío tiene total 0 (CP-F-15)', () => {
    c.add(leche); c.remove('P1');
    assert.ok(c.isEmpty()); assert.equal(c.total(), 0); assert.equal(c.subtotal('P1'), 0);
  });
});
