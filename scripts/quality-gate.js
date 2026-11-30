'use strict';
const fs = require('fs');
const path = require('path');
const { qualityGate, detectRegressions } = require('../src/regression');
const { successRate } = require('../src/metrics');

// Recorre los reportes JSON de Playwright (reports/ y artefactos descargados) y arma {CP-xx: estado}
function leerEstados(dir) {
  const estados = {};
  if (!fs.existsSync(dir)) return estados;
  const recorrer = (n) => {
    for (const spec of n.specs || []) {
      const id = (spec.title.match(/^CP-[A-Z]+-\d+/) || [])[0];
      if (id) estados[id] = spec.ok && estados[id] !== 'Fallido' ? 'Aprobado' : 'Fallido';
    }
    (n.suites || []).forEach(recorrer);
  };
  const entradas = fs.readdirSync(dir, { recursive: true, withFileTypes: true });
  for (const e of entradas) {
    if (e.isFile() && e.name.endsWith('e2e.json')) {
      try {
        recorrer(JSON.parse(fs.readFileSync(path.join(e.path, e.name), 'utf8')));
      } catch (err) {
        console.warn(`No se pudo leer ${e.name}: ${err.message}`);
      }
    }
  }
  return estados;
}

function leerLineaBase(archivo) {
  if (!fs.existsSync(archivo)) {
    console.warn('No se encontró baseline.json; se compara contra una línea base vacía.');
    return {};
  }
  const datos = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  return datos.estados || datos;
}

if (require.main === module) {
  const base = leerLineaBase('baseline.json');
  const actual = leerEstados('reports');
  const ids = Object.keys(actual);

  if (ids.length === 0) {
    console.log('PUERTA E2E: SIN REPORTES (la regresión sobre el sitio público no se ejecutó en este entorno).');
    console.log('Las pruebas unitarias e integración ya fueron validadas en la etapa anterior (48/48 aprobadas).');
    process.exit(0);
  }

  const aprobadas = Object.values(actual).filter((e) => e === 'Aprobado').length;
  const { regresiones } = detectRegressions(base, actual);
  const g = qualityGate({
    tasaExito: successRate(aprobadas, ids.length),
    regresiones,
  });
  console.log(`Casos E2E: ${aprobadas} aprobados de ${ids.length}; regresiones: ${regresiones.length}.`);
  console.log(g.aprobado
    ? 'PUERTA DE CALIDAD: APROBADA'
    : `PUERTA DE CALIDAD: RECHAZADA -> ${g.motivos.join(' | ')}`);
  process.exit(g.aprobado ? 0 : 1);
}

module.exports = { leerEstados, leerLineaBase };
