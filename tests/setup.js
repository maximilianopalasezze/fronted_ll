import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { servidor } from './servidor.js'
import { biblioteca } from '../src/store/api.js'
import { crearStore } from '../src/store/index.js'

// Un store por prueba impide que un acierto de caché o un error contamine otro caso.
export let store
beforeAll(() => {
  window.scrollTo = jest.fn()
  servidor.listen({ onUnhandledRequest: 'error' })
})
beforeEach(() => {
  store = crearStore()
})
afterEach(() => {
  cleanup()
  store.dispatch(biblioteca.util.resetApiState())
  servidor.resetHandlers()
  jest.restoreAllMocks()
})
afterAll(() => servidor.close())
