'use strict';
/** Normaliza el término de búsqueda: minúsculas, sin tildes, sin espacios repetidos. */
function normalizeTerm(term) {
  if (typeof term !== 'string') return '';
  return term.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}
function isValidTerm(term) {
  const t = normalizeTerm(term);
  return t.length >= 2 && t.length <= 80;
}
function filterProducts(productos, { categoria, precioMax, soloDisponibles } = {}) {
  return productos.filter((p) =>
    (!categoria || p.categoria === categoria) &&
    (precioMax === undefined || p.precio <= precioMax) &&
    (!soloDisponibles || p.stock > 0));
}
module.exports = { normalizeTerm, isValidTerm, filterProducts };
