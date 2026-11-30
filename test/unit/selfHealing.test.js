'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { healSelector, jaccard } = require('../../src/selfHealing');

const roto = { texto: 'Agregar al carro', clase: 'btn add-cart', rol: 'button' };
const dom = [
  { selector: '#logo', texto: 'Plaza Vea', clase: 'logo', rol: 'img' },
  { selector: 'button.btn-add-v2', texto: 'Agregar al carrito', clase: 'btn add cart v2', rol: 'button' },
  { selector: 'a.help', texto: 'Ayuda', clase: 'link', rol: 'link' },
];
test('UT-35 jaccard mide similitud y maneja vacíos', () => { assert.equal(jaccard('a b', 'a b'), 1); assert.equal(jaccard('', ''), 0); });
test('UT-36 healSelector repara el localizador cambiado', () => {
  const r = healSelector(roto, dom); assert.equal(r.selector, 'button.btn-add-v2'); assert.ok(r.confianza >= 0.4);
});
test('UT-37 healSelector no propone si la confianza es baja', () => assert.equal(healSelector({ texto: 'zzz', clase: 'qqq', rol: 'x' }, dom), null));
test('UT-39 el rol aporta peso y el umbral es inclusivo', () => {
  const o = { texto: 'agregar carrito', clase: '', rol: 'button' };
  const c = [{ selector: 'x', texto: 'agregar', clase: '', rol: 'button' }];
  assert.equal(healSelector(o, c).selector, 'x');
  assert.equal(healSelector(o, c, 0.45).selector, 'x');
  assert.equal(healSelector(o, [{ ...c[0], rol: 'link' }]), null);
});
