import { http, HttpResponse } from 'msw'
import { store } from './setup.js'
import { servidor } from './servidor.js'
import { biblioteca, mensajeError } from '../src/store/api.js'
import { libros } from '../src/data/biblioteca.js'

const { libro, catalogo, usuarios } = biblioteca.endpoints
const cargar = (endpoint, id, opciones) => store.dispatch(endpoint.initiate(id, opciones))

describe('REST y GraphQL con el servidor MSW de la aplicación', () => {
  test('resuelve selecciones reales del esquema y solo devuelve los campos solicitados', async () => {
    const respuesta = await fetch(new URL('graphql', document.baseURI), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'query Muestra($id: ID!) { libro(id: $id) { isbn } }',
        variables: { id: libros[0].id },
      }),
    })
    expect(await respuesta.json()).toEqual({ data: { libro: { isbn: libros[0].isbn } } })
  })

  test('no acepta mutaciones en el servicio de consulta', async () => {
    const respuesta = await fetch(new URL('graphql', document.baseURI), {
      method: 'POST',
      body: JSON.stringify({ query: 'mutation { borrarLibro }' }),
    })
    const resultado = await respuesta.json()
    expect(resultado.errors.length).toBeGreaterThan(0)
    expect(resultado.data).toBeFalsy()
  })

  test('deduplica solicitudes simultáneas y al refrescar una ficha conserva la caché de la otra', async () => {
    const fetchReal = jest.spyOn(globalThis, 'fetch')
    const [a, b] = libros
    const opciones = { subscribe: false }
    const [primera, segunda] = await Promise.all([
      cargar(libro, a.id, opciones),
      cargar(libro, a.id, opciones),
    ])
    expect(primera.data.id).toBe(a.id)
    expect(primera.data).toEqual(segunda.data)
    expect(fetchReal).toHaveBeenCalledTimes(1)
    await cargar(libro, b.id, opciones)
    await cargar(libro, b.id, { ...opciones, forceRefetch: true })
    expect(fetchReal).toHaveBeenCalledTimes(3)
    const previa = await cargar(libro, a.id, opciones)
    expect(previa.data.id).toBe(a.id)
    expect(fetchReal).toHaveBeenCalledTimes(3)
  })

  test('recupera el catálogo desde la red después de limpiar el estado', async () => {
    const fetchReal = jest.spyOn(globalThis, 'fetch')
    await cargar(catalogo)
    store.dispatch(biblioteca.util.resetApiState())
    expect((await cargar(catalogo)).data).toHaveLength(libros.length)
    expect(fetchReal).toHaveBeenCalledTimes(2)
  })

  test.each([
    ['red', () => HttpResponse.error(), /conexión/i],
    ['HTTP', () => HttpResponse.json({}, { status: 503 }), /503/],
    ['JSON roto', () => HttpResponse.text('{'), /válida/],
    ['estructura inválida', () => HttpResponse.json([{ titulo: 'incompleto' }]), /válida/],
  ])('controla un error de %s', async (_, responder, esperado) => {
    servidor.use(http.get('*/api/libros', responder))
    const resultado = await cargar(catalogo)
    expect(resultado.error).toMatch(esperado)
  })

  test('informa un tiempo de espera agotado sin esperas reales', () => {
    expect(mensajeError('TIMEOUT_ERROR')).toMatch(/demasiado/)
  })

  test('rechaza un historial sin estructura y un libro con identificador distinto', async () => {
    const [otro] = (await cargar(catalogo)).data
    servidor.use(
      http.post('*/graphql', () => HttpResponse.json({ data: { usuarios: [null], libro: otro } })),
    )
    expect((await cargar(usuarios)).isError).toBe(true)
    expect((await cargar(libro, 'otro')).isError).toBe(true)
  })
})
