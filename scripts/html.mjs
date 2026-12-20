import { build } from 'vite'
import { libros } from '../src/data/biblioteca.js'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// Versión de un solo archivo para AVA. En disco, MSW usa su interceptor de fetch.
const portadas = {}
for (const { portada } of libros) {
  const imagen = await readFile('public/' + portada)
  portadas[portada] = 'data:image/jpeg;base64,' + imagen.toString('base64')
}

const { output } = await build({
  define: { __PORTADAS__: JSON.stringify(portadas) },
  build: {
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const javascript = output.find((item) => item.type === 'chunk').code
const css = output.find((item) => item.fileName.endsWith('.css')).source
const plantilla = output.find((item) => item.fileName === 'index.html').source
let html = plantilla
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => '<script type="module">' + javascript.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')

for (const nombre of ['libro.svg', 'lectura.svg']) {
  const imagen = await readFile('public/' + nombre)
  html = html.replaceAll('./' + nombre, 'data:image/svg+xml;base64,' + imagen.toString('base64'))
}

await mkdir('artifacts', { recursive: true })
await writeFile('artifacts/Maximiliano_Palasezze_PFY2202_HTML_Semana1.html', html)
