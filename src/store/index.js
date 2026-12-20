import { configureStore, createSlice } from '@reduxjs/toolkit'
import { biblioteca } from './api.js'

const inicial = { termino: '', genero: '', disponibles: false, vista: 'cuadricula', usuario: '' }
const filtros = createSlice({
  name: 'filtros',
  initialState: inicial,
  reducers: {
    cambiar: (estado, accion) => ({ ...estado, ...accion.payload }),
    limpiarCatalogo: (estado) => ({ ...inicial, vista: estado.vista, usuario: estado.usuario }),
  },
})
export const { cambiar, limpiarCatalogo } = filtros.actions

export function crearStore() {
  return configureStore({
    reducer: { filtros: filtros.reducer, [biblioteca.reducerPath]: biblioteca.reducer },
    middleware: (predeterminados) => predeterminados().concat(biblioteca.middleware),
  })
}
