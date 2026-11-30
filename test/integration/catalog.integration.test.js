'use strict';
const { test, describe, mock } = require('node:test');
const assert = require('node:assert/strict');
const { CatalogClient } = require('../../src/catalogClient');
const { Cart } = require('../../src/cart');
const { filterProducts } = require('../../src/search');
const { parsePrice } = require('../../src/pricing');

// STUB: respuesta fija del servicio de catálogo
const stubHttp = (respuestas) => { let i = 0; return { get: mock.fn(async () => respuestas[Math.min(i++, respuestas.length - 1)]) }; };
const item = (id, precio, stock) => ({ id, nombre: `Prod ${id}`, precioTexto: precio, stock, categoria: 'Lácteos' });

describe('Integración búsqueda → filtro → carrito', () => {
  test('IT-01 flujo completo: busca, filtra, agrega y calcula total (CP-F-01, 04, 07, 14)', async () => {
    const http = stubHttp([{ status: 200, body: { items: [item('A', 'S/ 4.50', 5), item('B', 'S/ 12.00', 0), item('C', 'S/ 8.00', 9)] } }]);
    const r = await new CatalogClient(http).search('Leche');
    assert.equal(r.ok, true);
    const productos = r.productos.map((p) => ({ ...p, precio: parsePrice(p.precioTexto) }));
    const disp = filterProducts(productos, { soloDisponibles: true });
    assert.equal(disp.length, 2);
    const cart = new Cart();
    cart.add(disp[0], 2); cart.add(disp[1], 1);
    assert.equal(cart.total(), 17);
    assert.equal(http.get.mock.callCount(), 1);
    assert.match(http.get.mock.calls[0].arguments[0], /q=leche/);
  });
  test('IT-02 búsqueda sin resultados devuelve lista vacía controlada (CP-F-02)', async () => {
    const r = await new CatalogClient(stubHttp([{ status: 200, body: { items: [] } }])).search('xyzqwerty');
    assert.deepEqual(r, { ok: true, productos: [] });
  });
  test('IT-03 término vacío no invoca al servicio (CP-F-03)', async () => {
    const http = stubHttp([{ status: 200, body: { items: [] } }]);
    const r = await new CatalogClient(http).search('  ');
    assert.equal(r.motivo, 'termino-invalido'); assert.equal(http.get.mock.callCount(), 0);
  });
  test('IT-04 reintenta ante HTTP 500 y se recupera (fiabilidad)', async () => {
    const http = stubHttp([{ status: 500 }, { status: 503 }, { status: 200, body: { items: [item('A', 'S/ 1.00', 1)] } }]);
    const r = await new CatalogClient(http, { reintentos: 2 }).search('pan');
    assert.equal(r.ok, true); assert.equal(http.get.mock.callCount(), 3);
  });
  test('IT-05 agota reintentos y reporta servicio no disponible', async () => {
    const http = stubHttp([{ status: 500 }]);
    const r = await new CatalogClient(http, { reintentos: 1 }).search('pan');
    assert.equal(r.ok, false); assert.equal(r.motivo, 'servicio-no-disponible'); assert.equal(http.get.mock.callCount(), 2);
  });
  test('IT-06 maneja excepciones de red (MOCK que lanza error)', async () => {
    const http = { get: mock.fn(async () => { throw new Error('ECONNRESET'); }) };
    const r = await new CatalogClient(http, { reintentos: 1 }).search('pan');
    assert.equal(r.motivo, 'servicio-no-disponible'); assert.equal(r.error, 'ECONNRESET');
  });
  test('IT-07 errores 4xx no se reintentan', async () => {
    const http = stubHttp([{ status: 404 }]);
    const r = await new CatalogClient(http).search('pan');
    assert.equal(r.motivo, 'http-404'); assert.equal(http.get.mock.callCount(), 1);
  });
  test('IT-08 respuesta 200 sin lista de items se trata como vacía', async () => {
    const r = await new CatalogClient(stubHttp([{ status: 200, body: {} }])).search('pan');
    assert.deepEqual(r.productos, []);
  });
});
