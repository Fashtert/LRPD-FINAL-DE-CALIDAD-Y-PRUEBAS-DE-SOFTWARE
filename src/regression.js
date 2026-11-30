'use strict';
/** Compara una ejecución con la línea base y detecta regresiones (puerta de calidad del pipeline). */
function detectRegressions(base, actual) {
  const regresiones = [], mejoras = [], nuevos = [];
  for (const [id, estado] of Object.entries(actual)) {
    if (!(id in base)) { nuevos.push(id); continue; }
    if (base[id] === 'Aprobado' && estado !== 'Aprobado') regresiones.push(id);
    if (base[id] !== 'Aprobado' && estado === 'Aprobado') mejoras.push(id);
  }
  return { regresiones, mejoras, nuevos };
}
function qualityGate({ tasaExito, regresiones, umbral = 90 }) {
  const motivos = [];
  if (tasaExito < umbral) motivos.push(`Tasa de éxito ${tasaExito}% < ${umbral}%`);
  if (regresiones.length > 0) motivos.push(`Regresiones: ${regresiones.join(', ')}`);
  return { aprobado: motivos.length === 0, motivos };
}
module.exports = { detectRegressions, qualityGate };
