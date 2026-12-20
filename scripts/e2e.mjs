import { preview } from 'vite'
import cypress from 'cypress'
import { mkdir, writeFile } from 'node:fs/promises'

const cobertura = process.argv.includes('--coverage')
const carpeta = cobertura ? 'dist-coverage' : 'dist'
const destino = cobertura ? 'cobertura' : 'produccion'
// El sistema operativo reserva un puerto libre. El mismo servidor entrega el worker y la aplicación.
const servidor = await preview({
  build: { outDir: carpeta },
  preview: { host: '127.0.0.1', port: 0, open: false },
})
try {
  const baseUrl = 'http://127.0.0.1:' + servidor.httpServer.address().port
  const resultados = await cypress.run({
    browser: process.env.E2E_BROWSER || 'electron',
    config: {
      baseUrl,
      screenshotsFolder: 'artifacts/' + destino + '/capturas',
      videosFolder: 'artifacts/' + destino + '/videos',
    },
    env: { cobertura },
  })
  if (resultados.failures) throw new Error(resultados.message)
  const { totalTests, totalPassed, totalFailed, totalPending, totalSkipped } = resultados
  await mkdir('artifacts', { recursive: true })
  await writeFile(
    'artifacts/' + destino + '.json',
    JSON.stringify(
      {
        totalTests,
        totalPassed,
        totalFailed,
        totalPending,
        totalSkipped,
      },
      null,
      2,
    ),
  )
  if (!totalTests || totalPassed !== totalTests) throw new Error('Hay casos E2E sin aprobar.')
} finally {
  await servidor.close()
}
