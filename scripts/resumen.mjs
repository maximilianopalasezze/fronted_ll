import { readFileSync, writeFileSync } from 'node:fs'
const leer = (ruta) => JSON.parse(readFileSync(ruta, 'utf8'))
const jest = leer('artifacts/jest.json')
const e2e = leer('artifacts/produccion.json')
const medicion = leer('artifacts/cobertura.json')
const unidad = leer('coverage/jest/coverage-summary.json').total
const navegador = leer('coverage/e2e/coverage-summary.json').total
const resultados = (datos) =>
  ['statements', 'branches', 'functions', 'lines'].map((m) => datos[m].pct + '%').join(' | ')
if (e2e.totalTests !== medicion.totalTests)
  throw new Error('Difieren los casos E2E de ambas compilaciones.')
const texto = `## Lecturas para Todos · Resultados

| Pruebas | Aprobadas | Sentencias | Ramas | Funciones | Líneas |
| --- | ---: | ---: | ---: | ---: | ---: |
| Jest y RTL | ${jest.numPassedTests}/${jest.numTotalTests} | ${resultados(unidad)} |
| Cypress | ${e2e.totalPassed}/${e2e.totalTests} | ${resultados(navegador)} |

Cypress comprueba primero la versión de producción y repite los mismos recorridos con instrumentación de Istanbul para medir la cobertura. Los porcentajes representan el código de src.
`
writeFileSync('artifacts/resultados.md', texto)
console.log(texto)
