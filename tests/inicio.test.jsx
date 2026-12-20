import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRoot } from 'react-dom/client'
import { Consulta } from '../src/components/Estados.jsx'
import { Portada } from '../src/components/Portada.jsx'
import { libros } from '../src/data/biblioteca.js'

const mockInicio = jest.fn()
jest.mock('msw/browser', () => ({ setupWorker: () => ({ start: mockInicio }) }), { virtual: true })
jest.mock('../src/styles.css', () => ({}))
jest.mock('react-dom/client', () => ({
  ...jest.requireActual('react-dom/client'),
  createRoot: jest.fn(),
}))

test('espera a MSW, muestra el fallo de arranque y deja reintentar antes de montar la app', async () => {
  const contenedor = document.createElement('div')
  contenedor.id = 'root'
  document.body.append(contenedor)
  const root = jest.requireActual('react-dom/client').createRoot(contenedor)
  createRoot.mockReturnValue(root)
  let habilitar
  mockInicio.mockRejectedValueOnce(new Error('Inicio fallido')).mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        habilitar = resolve
      }),
  )
  try {
    await act(async () => {
      await import('../src/main.jsx')
    })
    expect(await screen.findByRole('alert')).toBeVisible()
    expect(mockInicio).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceWorker: { url: new URL('mockServiceWorker.js', document.baseURI).href },
      }),
    )
    await userEvent.setup().click(screen.getByRole('button', { name: /reintentar/i }))
    await waitFor(() => expect(mockInicio).toHaveBeenCalledTimes(2))
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    await act(async () => {
      habilitar()
    })
    expect(await screen.findByRole('article', { name: libros[0].titulo })).toBeVisible()
  } finally {
    act(() => root.unmount())
    contenedor.remove()
  }
})

test('al actualizar se mantiene el contenido visible junto al aviso de progreso', () => {
  render(
    <Consulta consulta={{ currentData: 'Colección anterior', isFetching: true }}>
      {(datos) => <p>{datos}</p>}
    </Consulta>,
  )
  expect(screen.getByRole('status')).toHaveTextContent(/actualizando/i)
  expect(screen.getByText('Colección anterior')).toBeVisible()
})

test('si falla una portada muestra el título y recupera la imagen al cambiar de libro', () => {
  const [obra, siguiente] = libros
  const { rerender } = render(<Portada libro={obra} />)
  const imagen = screen.getByRole('img', { name: new RegExp(obra.titulo) })
  expect(imagen).toHaveAttribute('src', obra.portada)
  fireEvent.error(imagen)
  expect(screen.getByText(obra.titulo)).toBeVisible()
  rerender(<Portada libro={siguiente} />)
  expect(screen.getByRole('img')).toHaveAttribute('src', siguiente.portada)
})
