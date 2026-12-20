import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { http, HttpResponse } from 'msw'
import { App } from '../src/App.jsx'
import { libros, lectores, prestamos } from '../src/data/biblioteca.js'
import { store } from './setup.js'
import { servidor } from './servidor.js'

const [obra, segunda, agotada] = libros
const [persona] = lectores
const enlace = (name) => screen.getByRole('link', { name })
const boton = (name) => screen.getByRole('button', { name })
const titulo = (name) => screen.findByRole('heading', { name, level: 1 })
const buscador = () => screen.getByRole('searchbox')
const ficha = (nombre) => screen.findByRole('article', { name: nombre })
function abrir(ruta = '/') {
  const usuario = userEvent.setup()
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[ruta]}>
        <App />
      </MemoryRouter>
    </Provider>,
  )
  return usuario
}

describe('Navegación y estado global', () => {
  test('entra sin credenciales, con resumen, detalles y enlaces a los lectores actuales', async () => {
    const user = abrir()
    expect(screen.getByRole('status')).toBeVisible()
    const tarjeta = within(await ficha(obra.titulo))
    const activos = prestamos.filter((p) => p.libroId === obra.id && !p.devuelto)
    const vigentes = prestamos.filter((p) => !p.devuelto)
    expect(screen.getByText(new RegExp(libros.length + ' título'))).toBeVisible()
    expect(screen.getByText(new RegExp(vigentes.length + ' en préstamo'))).toBeVisible()
    expect(tarjeta.getByText(new RegExp(obra.isbn))).toBeVisible()
    expect(tarjeta.getByText(new RegExp(obra.copias - activos.length + ' disponible'))).toBeVisible()
    expect(tarjeta.getByText(new RegExp(activos.length + ' prestada'))).toBeVisible()
    await user.click(tarjeta.getByRole('link', { name: persona.nombre }))
    expect(await titulo(persona.nombre)).toBeVisible()
  })

  test('combina género y disponibilidad, encuentra por ISBN y conserva filtros al volver', async () => {
    const user = abrir()
    const selector = await screen.findByRole('combobox')
    await user.selectOptions(selector, agotada.genero)
    expect(screen.getAllByRole('article')).toHaveLength(
      Math.min(10, libros.filter((l) => l.genero === agotada.genero).length),
    )
    await user.click(screen.getByRole('switch'))
    expect(screen.queryByRole('article', { name: agotada.titulo })).not.toBeInTheDocument()
    await user.click(boton(/lista/i))
    await user.type(buscador(), obra.isbn)
    expect(screen.getByRole('heading', { name: /1 libro encontrado$/i })).toBeVisible()
    await user.click(enlace(obra.titulo))
    expect(await titulo(obra.titulo)).toBeVisible()
    await user.click(enlace(/volver/i))
    expect(buscador()).toHaveValue(obra.isbn)
    expect(boton(/lista/i)).toHaveAttribute('aria-pressed', 'true')
    await user.click(boton(/limpiar filtros/i))
    expect(screen.getAllByRole('article')).toHaveLength(libros.length)
    await user.click(boton(/cuadrícula/i))
    expect(boton(/cuadrícula/i)).toHaveAttribute('aria-pressed', 'true')
  })

  test('el buscador admite tildes omitidas y puede volver desde un resultado vacío', async () => {
    const user = abrir()
    await ficha(obra.titulo)
    await user.type(buscador(), 'marquez')
    expect(await ficha(obra.titulo)).toBeVisible()
    await user.click(boton(/limpiar búsqueda/i))
    await user.type(buscador(), 'zzzzz')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
    await user.click(boton(/limpiar filtros/i))
    expect(buscador()).toHaveValue('')
  })

  test('la ficha GraphQL enlaza al historial y separa fechas reales y previstas', async () => {
    const user = abrir('/libros/' + obra.id)
    await titulo(obra.titulo)
    const prestamo = prestamos.find((p) => p.libroId === obra.id && p.lectorId === persona.id)
    const fila = enlace(new RegExp(persona.nombre))
    expect([...fila.querySelectorAll('time')].map((t) => t.dateTime)).toEqual([
      prestamo.inicio,
      prestamo.devolucion,
    ])
    await user.click(fila)
    await titulo(persona.nombre)
    expect(screen.getByText(new RegExp(obra.isbn))).toBeVisible()
    expect(screen.getAllByText(/devolución prevista/i)).toHaveLength(personaActivos(persona).length)
    expect(screen.getByText(/devolución realizada/i)).toBeVisible()
    const devuelto = prestamos.find((p) => p.devuelto && p.lectorId === persona.id)
    const obraDevuelta = libros.find((l) => l.id === devuelto.libroId)
    await user.click(enlace(new RegExp(obraDevuelta.titulo)))
    await titulo(obraDevuelta.titulo)
    expect(screen.queryByRole('link', { name: new RegExp(persona.nombre) })).not.toBeInTheDocument()
  })

  test('filtra el directorio, restablece la lista y muestra lectores sin préstamos vigentes', async () => {
    const user = abrir('/usuarios')
    await screen.findByRole('searchbox')
    const sinPrestamos = lectores.find((p) => !personaActivos(p).length)
    await user.type(buscador(), 'zzz')
    await user.click(boton(/limpiar filtros/i))
    await user.type(buscador(), 'martin')
    await user.click(enlace(sinPrestamos.nombre))
    expect(await titulo(sinPrestamos.nombre)).toBeVisible()
    expect(screen.getByRole('heading', { name: /0 préstamos/i })).toBeVisible()
    await user.click(enlace(/volver/i))
    expect(buscador()).toHaveValue('martin')
    await user.click(boton(/limpiar búsqueda/i))
    await user.click(enlace(lectores[2].nombre))
    expect(screen.getByText(/sin devoluciones/i)).toBeVisible()
    await user.click(enlace(/saltar/i))
    expect(screen.getByRole('main')).toHaveFocus()
  })

  test.each(['/desconocido', '/usuarios/inexistente', '/libros/inexistente'])(
    'permite volver desde %s',
    async (ruta) => {
      const user = abrir(ruta)
      expect(await screen.findByText('404')).toBeVisible()
      await user.click(enlace(/volver/i))
      expect(await screen.findByRole('searchbox')).toBeVisible()
    },
  )
})

function personaActivos(persona) {
  return prestamos.filter((p) => p.lectorId === persona.id && !p.devuelto)
}

describe('Errores y recuperación en pantalla', () => {
  test('MSW simula un único HTTP 500 y Reintentar devuelve los datos', async () => {
    servidor.use(http.get('*/api/libros', () => HttpResponse.json({}, { status: 500 }), { once: true }))
    const user = abrir()
    expect(await screen.findByRole('alert')).toHaveTextContent('500')
    await user.click(boton(/reintentar/i))
    expect(await ficha(segunda.titulo)).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('un error del esquema GraphQL se recupera en la ficha correcta', async () => {
    servidor.use(
      http.post('*/graphql', () => HttpResponse.json({ errors: [{ message: 'no disponible' }] }), {
        once: true,
      }),
    )
    const user = abrir('/libros/' + segunda.id)
    expect(await screen.findByRole('alert')).toHaveTextContent(/graphql/i)
    await user.click(boton(/reintentar/i))
    expect(await titulo(segunda.titulo)).toBeVisible()
  })

  test('no pierde los resultados durante el refresco fallido y espera la recuperación', async () => {
    const user = abrir()
    await ficha(obra.titulo)
    servidor.use(http.get('*/api/libros', () => HttpResponse.error(), { once: true }))
    await user.click(boton(/actualizar/i))
    expect(await screen.findByRole('alert')).toBeVisible()
    expect(await ficha(obra.titulo)).toBeVisible()
    await user.click(boton(/reintentar/i))
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
    expect(await ficha(obra.titulo)).toBeVisible()
  })
})
