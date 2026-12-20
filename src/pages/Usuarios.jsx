import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { useUsuariosQuery } from '../store/api.js'
import { cambiar } from '../store/index.js'
import { activos, cantidad, iniciales, normalizar } from '../utils/consultas.js'
import { Buscador } from '../components/Filtros.jsx'
import { Resumen } from '../components/Resumen.jsx'
import { Actualizar, Consulta, SinResultados } from '../components/Estados.jsx'

function Fila({ usuario }) {
  const prestamos = activos(usuario)
  return (
    <li>
      <Link className="fila" to={`/usuarios/${usuario.id}`} aria-label={usuario.nombre}>
        <span className="avatar" aria-hidden="true">
          {iniciales(usuario.nombre)}
        </span>
        <div className="min-w-0 flex-1">
          <h3>{usuario.nombre}</h3>
          <p className="mt-1 text-sm text-tenue">
            {prestamos.map((p) => p.libro.titulo).join(' · ') || 'Sin préstamos activos'}
          </p>
        </div>
        <span className="recuento">{cantidad(prestamos.length, 'préstamo')}</span>
        <ChevronRight size={19} />
      </Link>
    </li>
  )
}

export function Usuarios() {
  const consulta = useUsuariosQuery()
  const termino = useSelector((estado) => estado.filtros.usuario)
  const dispatch = useDispatch()
  const visibles = consulta.currentData?.filter((usuario) =>
    normalizar(usuario.nombre).includes(normalizar(termino)),
  )
  return (
    <Consulta consulta={consulta}>
      {(usuarios) => (
        <>
          <Resumen usuarios={usuarios} />
          <div className="my-6 flex items-center gap-3">
            <Buscador usuarios />
            <Actualizar consulta={consulta} />
          </div>
          <h2 className="mb-4" aria-live="polite">
            {cantidad(visibles.length, 'usuario')}
          </h2>
          {visibles.length ? (
            <ul className="panel divide-y divide-linea">
              {visibles.map((usuario) => (
                <Fila key={usuario.id} usuario={usuario} />
              ))}
            </ul>
          ) : (
            <SinResultados limpiar={() => dispatch(cambiar({ usuario: '' }))} />
          )}
        </>
      )}
    </Consulta>
  )
}
