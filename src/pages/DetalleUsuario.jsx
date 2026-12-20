import { useParams } from 'react-router'
import { useUsuariosQuery } from '../store/api.js'
import { activos, cantidad } from '../utils/consultas.js'
import { Actualizar, Consulta, NoEncontrado, Volver } from '../components/Estados.jsx'
import { Prestamos } from '../components/Prestamos.jsx'

export function DetalleUsuario() {
  const { id } = useParams()
  const consulta = useUsuariosQuery()
  return (
    <Consulta consulta={consulta}>
      {(usuarios) => {
        const usuario = usuarios.find((item) => item.id === id)
        if (!usuario) return <NoEncontrado tipo="Usuario" />
        const vigentes = activos(usuario)
        const devueltos = usuario.historial.filter((p) => p.devuelto)
        return (
          <>
            <div className="flex items-center justify-between">
              <Volver usuarios />
              <Actualizar consulta={consulta} />
            </div>
            <h1 className="my-6">{usuario.nombre}</h1>
            <h2 className="mb-4">{cantidad(vigentes.length, 'préstamo activo', 'préstamos activos')}</h2>
            <Prestamos registros={vigentes} vacio="Este usuario no tiene libros en préstamo." />
            <h2 className="mt-8 mb-4">Devoluciones</h2>
            <Prestamos registros={devueltos} vacio="Sin devoluciones registradas." />
          </>
        )
      }}
    </Consulta>
  )
}
