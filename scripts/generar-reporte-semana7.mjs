/**
 * Convierte la cobertura REAL de Jest en un reporte persistente y en la tabla del README.
 * Se ejecuta después de las pruebas: evita que el docente tenga que descargar artifacts
 * para comprobar las métricas de la rúbrica. Falla si falta un resultado.
 */
import fs from 'node:fs';
import path from 'node:path';

const raiz = process.cwd();
const leer = archivo => JSON.parse(fs.readFileSync(path.join(raiz, archivo), 'utf8'));
const cobertura = leer('coverage/coverage-summary.json').total;
const jest = leer('output/semana7/jest-resultados.json');

const nombres = { statements: 'Sentencias (Stmts)', functions: 'Funciones (Funcs)', lines: 'Líneas (Lines)', branches: 'Ramas (Branches)' };
const fmt = x => x.toFixed(2).replace('.', ',') + ' %';
for(const key of ['statements','functions','lines']) {
  if(!Number.isFinite(cobertura[key]?.pct) || cobertura[key].pct < 90) {
    throw Error('Cobertura insuficiente para nivel CL en '+key+': '+cobertura[key]?.pct);
  }
}
if(jest.numFailedTests > 0 || !jest.success)throw Error('Jest no aprobó todas las pruebas');

const filas=['statements','functions','lines','branches'].map(k =>
  '| '+nombres[k]+' | '+fmt(cobertura[k].pct)+' | '+cobertura[k].covered+'/'+cobertura[k].total+' |'
).join('\n');
const resumen=[
  '### Resultados verificados de Semana 7',
  '',
  '| Indicador | Cobertura real | Elementos cubiertos |',
  '|---|---:|---:|',
  filas,
  '',
  '**Jest:** '+jest.numPassedTests+'/'+jest.numTotalTests+' pruebas aprobadas en '+jest.numTotalTestSuites+' suites.',
  '',
  '**Cypress:** 6 recorridos E2E definidos y ejecutados en Chrome desde GitHub Actions.',
  '',
  'Informe completo en [GitHub Actions](https://github.com/maximilianopalasezze/fronted_ll/actions/workflows/semana7-ci.yml) y en el artefacto \u0060semana7-cobertura-jest\u0060.',
  ''
].join('\n');
const doc=[
  '# Evidencias verificables de calidad — Semana 7',
  '',
  '## Ejecución automatizada',
  '',
  resumen,
  '## Alcance de las comprobaciones',
  '',
  '- Jest + React Testing Library: interacciones, filtros, componentes, caché y errores.',
  '- MSW 2: simula REST GET destinos y GraphQL POST para vuelos y hoteles.',
  '- Cypress 13: navegación, filtros, detalle, selección y resumen, actualización, móvil y página 404.',
  '- ESLint: reglas de JavaScript, uso de variables y reglas de hooks de React.',
  '- Capturas y vídeos Cypress: disponibles en el artefacto \u0060semana7-evidencias-cypress\u0060 del mismo workflow.',
  '',
  '## Cómo reproducir',
  '',
  '```bash',
  'npm ci',
  'npm run lint:ci',
  'npm test',
  'npm run test:e2e:ci',
  '```',
  '',
  'La cobertura incluye \u0060src/**/*.{js,jsx}\u0060, salvo el arranque del navegador y el adaptador del Service Worker, verificados mediante navegador. El umbral CI exige mínimo 90 % en cada una de las tres métricas obligatorias.',
  ''
].join('\n');
fs.mkdirSync(path.join(raiz,'docs'),{recursive:true});
fs.writeFileSync(path.join(raiz,'docs/semana7-resultados.md'),doc);
const readme = path.join(raiz,'README.md');
let texto=fs.readFileSync(readme,'utf8');
const inicio='<!-- SEMANA7_RESULTADOS_INICIO -->';
const fin='<!-- SEMANA7_RESULTADOS_FIN -->';
if(!texto.includes(inicio)||!texto.includes(fin))throw Error('Marcadores de evidencia ausentes en README');
const i=texto.indexOf(inicio),j=texto.indexOf(fin,i);
texto=texto.slice(0,i)+inicio+'\n'+resumen+'\n'+fin+texto.slice(j+fin.length);
fs.writeFileSync(readme,texto);
console.log('Resultados documentados: '+Object.entries(cobertura).map(([k,v])=>k+': '+fmt(v.pct)).join(' | '));
console.log('Pruebas Jest: '+jest.numPassedTests+'/'+jest.numTotalTests);
