'use strict';
const { isValidTerm, normalizeTerm } = require('./search');

/** Cliente de catálogo con dependencia inyectada (http) para poder usar mocks y stubs. */
class CatalogClient {
  constructor(http, { reintentos = 2 } = {}) { this.http = http; this.reintentos = reintentos; }
  async search(term) {
    if (!isValidTerm(term)) return { ok: false, motivo: 'termino-invalido', productos: [] };
    let ultimoError;
    for (let i = 0; i <= this.reintentos; i++) {
      try {
        const r = await this.http.get(`/search?q=${encodeURIComponent(normalizeTerm(term))}`);
        if (r.status === 200) return { ok: true, productos: r.body.items || [] };
        if (r.status >= 500) { ultimoError = new Error(`HTTP ${r.status}`); continue; }
        return { ok: false, motivo: `http-${r.status}`, productos: [] };
      } catch (e) { ultimoError = e; }
    }
    return { ok: false, motivo: 'servicio-no-disponible', error: ultimoError.message, productos: [] };
  }
}
module.exports = { CatalogClient };
