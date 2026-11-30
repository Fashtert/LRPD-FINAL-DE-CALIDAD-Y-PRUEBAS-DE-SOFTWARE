'use strict';
/** Convierte textos de precio ("S/ 1,234.50", "S/12.9") a número. */
function parsePrice(text) {
  if (typeof text !== 'string') throw new TypeError('El precio debe ser texto');
  const limpio = text.replace(/S\/\.?/i, '').replace(/\s/g, '').replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) throw new RangeError(`Formato de precio inválido: ${text}`);
  return Number(limpio);
}
const redondear = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
module.exports = { parsePrice, redondear };
