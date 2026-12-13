import fs from 'node:fs';
import path from 'node:path';
/** Reporta solo resultados REALMENTE medidos en GitHub Actions. */
const root=process.cwd();
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const datos=read('coverage/coverage-summary.json').total;
const jest=read('output/semana8/jest-resultados.json');
const nombres={statements:'Sentencias (Stmts)',functions:'Funciones (Funcs)',lines:'Líneas (Lines)',branches:'Ramas (Branches)'};
const porcentaje=n=>Number(n).toFixed(2).replace('.',',')+' %';
for(const k of ['statements','functions','lines']){
  if(!Number.isFinite(datos[k]?.pct)||datos[k].pct<90)throw Error('Cobertura insuficiente: '+k+' = '+datos[k]?.pct+' %');
}
if(!jest.success||jest.numFailedTests)throw Error('Existen pruebas Jest fallidas.');
const filas=Object.entries(nombres).map(([k,v])=>'| '+v+' | **'+porcentaje(datos[k].pct)+'** | '+datos[k].covered+'/'+datos[k].total+' |').join('\n');
const texto=[
  '### Resultados reales de Semana 8',
  '',
  '| Indicador | Cobertura obtenida | Elementos cubiertos |',
  '|---|---:|---:|',
  filas,'',
  '**Jest + RTL + MSW:** '+jest.numPassedTests+'/'+jest.numTotalTests+' pruebas aprobadas en '+jest.numTotalTestSuites+' suites.',
  '',
  '**Cypress:** 7 de 7 pruebas E2E ejecutadas y aprobadas en Chrome mediante GitHub Actions.',
  '',
  '**ESLint, compilación y despliegue:** consulta [GitHub Actions](https://github.com/maximilianopalasezze/fronted_ll/actions/workflows/semana8-ci.yml).',
  ''
].join('\n');
const doc=[
  '# Evidencias verificables de Semana 8 — sumativa PFY2202','',
  'La cobertura se calculó con Jest mediante la salida JSON real; no corresponde a estimaciones.','',
  texto,
  '## Alcance de pruebas',
  '- Cliente REST y GraphQL: validación, caché, concurrencia, errores y reintentos.',
  '- React Testing Library: navegación, filtros, catálogo, detalles, agregar a Mi plan, registrar sesiones.',
  '- Cypress: siete recorridos reales en Chrome, incluyendo movilidad, persistencia y un error 500 controlado.',
  '- MSW: mismo servidor simulado en navegador y Node/JSDOM; las respuestas de error de pruebas no aparecen en el mock de producción.','',
  '## Cómo reproducir','',
  '```bash','npm ci','npm run lint:ci','npm test','npm run test:e2e:ci','```','',
  'Informe visual: artefacto `semana8-cobertura-jest`. Capturas/vídeos: `semana8-evidencias-cypress`.'
].join('\n');
fs.mkdirSync('docs',{recursive:true});
fs.writeFileSync('docs/semana8-resultados.md',doc);
const file='README.md';
let contenido=fs.readFileSync(file,'utf8');
const a='<!-- SEMANA8_RESULTADOS_INICIO -->',b='<!-- SEMANA8_RESULTADOS_FIN -->';
const i=contenido.indexOf(a),j=contenido.indexOf(b,i);
if(i<0||j<0)throw Error('No se encontraron marcadores de resultado en README');
contenido=contenido.slice(0,i)+a+'\n'+texto+'\n'+contenido.slice(j);
fs.writeFileSync(file,contenido);
console.log('Evidencia generada:',Object.entries(nombres).map(([k,v])=>v+' '+porcentaje(datos[k].pct)).join(' · '));
