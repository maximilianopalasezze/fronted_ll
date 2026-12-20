import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { HashRouter } from 'react-router'
import { App } from './App.jsx'
import { crearStore } from './store/index.js'
import './styles.css'

const root = createRoot(document.getElementById('root'))

async function iniciar() {
  try {
    const { iniciarBiblioteca } = await import('./mocks/browser.js')
    await iniciarBiblioteca()
  } catch {
    root.render(
      <main className="mx-auto max-w-lg p-10">
        <p role="alert">
          No se pudo iniciar la biblioteca. Abre la aplicación mediante HTTPS o localhost y permite los
          service workers.
        </p>
        <button className="accion mt-4" onClick={iniciar}>
          Reintentar
        </button>
      </main>,
    )
    return
  }
  root.render(
    <Provider store={crearStore()}>
      <HashRouter>
        <App />
      </HashRouter>
    </Provider>,
  )
}

iniciar()
