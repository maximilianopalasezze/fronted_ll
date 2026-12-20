import { setupWorker } from 'msw/browser'
import { handlers } from './handlers.js'

export function iniciarBiblioteca() {
  const worker = setupWorker(...handlers)
  return worker.start({
    serviceWorker: { url: new URL('mockServiceWorker.js', document.baseURI).href },
    onUnhandledRequest: 'bypass',
    quiet: true,
  })
}
