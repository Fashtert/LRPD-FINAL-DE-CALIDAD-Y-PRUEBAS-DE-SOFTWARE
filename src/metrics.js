'use strict';
const pct = (a, b) => (b === 0 ? 0 : Math.round((a / b) * 10000) / 100);
const successRate = (aprobadas, ejecutadas) => pct(aprobadas, ejecutadas);
const defectRate = (defectos, ejecutadas) => (ejecutadas === 0 ? 0 : Math.round((defectos / ejecutadas) * 100) / 100);
const average = (xs) => (xs.length === 0 ? 0 : Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100);
function classifyQuality(p) {
  if (p >= 90) return 'Muy alto';
  if (p >= 80) return 'Alto';
  if (p >= 70) return 'Medio';
  if (p >= 60) return 'Bajo';
  return 'Muy bajo';
}
function classifyResponse(seg) {
  if (seg <= 2) return 'Respuesta rápida';
  if (seg <= 4) return 'Respuesta aceptable';
  if (seg <= 6) return 'Respuesta lenta';
  return 'Respuesta crítica';
}
module.exports = { successRate, defectRate, average, classifyQuality, classifyResponse };
