const { defineConfig } = require('cypress')
const { createCoverageMap } = require('istanbul-lib-coverage')
const { createContext } = require('istanbul-lib-report')
const { create } = require('istanbul-reports')
const { readdirSync } = require('node:fs')
const path = require('node:path')

function informe(mapa) {
  const fuentes = readdirSync('src', { recursive: true }).filter((archivo) => /\.jsx?$/.test(archivo))
  const faltantes = fuentes.filter((archivo) => !mapa.files().includes(path.resolve('src', archivo)))
  if (faltantes.length) throw new Error('Falta instrumentar ' + faltantes.join(', '))
  const contexto = createContext({ dir: 'coverage/e2e', coverageMap: mapa })
  for (const formato of ['html', 'json-summary', 'lcovonly', 'text-summary']) {
    create(formato).execute(contexto)
  }
  const resumen = mapa.getCoverageSummary()
  for (const medida of ['lines', 'statements', 'functions', 'branches']) {
    if (!(resumen[medida].pct > 50)) throw new Error('Cobertura E2E insuficiente en ' + medida)
  }
}

module.exports = defineConfig({
  video: true,
  screenshotOnRunFailure: true,
  viewportWidth: 1440,
  viewportHeight: 960,
  defaultCommandTimeout: 10000,
  e2e: {
    specPattern: 'cypress/e2e/**/*.cy.js',
    setupNodeEvents(on, config) {
      if (!config.env.cobertura) return
      const mapa = createCoverageMap({})
      on('task', {
        cobertura(datos) {
          mapa.merge(datos)
          return null
        },
      })
      on('after:run', () => informe(mapa))
    },
  },
})
