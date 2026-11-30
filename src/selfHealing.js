'use strict';
/** Autocorrección heurística de localizadores: elige el elemento del DOM más parecido al selector roto. */
const tokens = (s) => new Set(String(s || '').toLowerCase().split(/[^a-z0-9áéíóúñ]+/).filter(Boolean));
function jaccard(a, b) {
  const A = tokens(a), B = tokens(b);
  if (A.size === 0 && B.size === 0) return 0;
  let inter = 0; for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}
function healSelector(objetivo, candidatos, umbral = 0.4) {
  let mejor = null, mejorScore = 0;
  for (const c of candidatos) {
    const score = 0.5 * jaccard(objetivo.texto, c.texto) + 0.3 * jaccard(objetivo.clase, c.clase) +
      0.2 * (objetivo.rol && objetivo.rol === c.rol ? 1 : 0);
    if (score > mejorScore) { mejorScore = score; mejor = c; }
  }
  return mejorScore >= umbral ? { selector: mejor.selector, confianza: Math.round(mejorScore * 100) / 100 } : null;
}
module.exports = { healSelector, jaccard };
