import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { esCatalogo, esDirectorio, esLibro } from './contratos.js'

const usuarios = `query UsuariosConPrestamos {
  usuarios {
    id nombre historial {
      inicio devolucion devuelto libro { id titulo autor isbn genero portada }
    }
  }
}`

const libro = `query DetalleLibro($id: ID!) {
  libro(id: $id) {
    id titulo autor isbn genero portada copias disponibles
    activos { id nombre inicio devolucion }
  }
}`

const peticion = fetchBaseQuery({ baseUrl: new URL('.', document.baseURI).href, timeout: 10000 })

export function mensajeError(estado) {
  if (estado === 'FETCH_ERROR') return 'No hay conexión con la biblioteca.'
  if (estado === 'TIMEOUT_ERROR') return 'La consulta tardó demasiado.'
  if (typeof estado === 'number') return `El servicio respondió con un error HTTP ${estado}.`
  return 'La respuesta de la biblioteca no es válida.'
}

async function consultar({ query, variables, campo, validar }, api, opciones) {
  const solicitud = query ? { url: 'graphql', method: 'POST', body: { query, variables } } : 'api/libros'
  const { error, data } = await peticion(solicitud, api, opciones)
  if (error) return { error: mensajeError(error.status) }
  if (query && data?.errors?.length) return { error: 'No se pudo completar la consulta GraphQL.' }
  const resultado = query ? data?.data?.[campo] : data
  return validar(resultado) ? { data: resultado } : { error: mensajeError() }
}

// Cada endpoint y argumento tiene su propia entrada. refetch solo actualiza la actual.
export const biblioteca = createApi({
  reducerPath: 'biblioteca',
  baseQuery: consultar,
  keepUnusedDataFor: 300,
  endpoints: (crear) => ({
    catalogo: crear.query({ query: () => ({ validar: esCatalogo }) }),
    usuarios: crear.query({
      query: () => ({ query: usuarios, campo: 'usuarios', validar: esDirectorio }),
    }),
    libro: crear.query({
      query: (id) => ({
        query: libro,
        variables: { id },
        campo: 'libro',
        validar: (item) => item === null || (esLibro(item) && item.id === id),
      }),
    }),
  }),
})

export const { useCatalogoQuery, useUsuariosQuery, useLibroQuery } = biblioteca
