import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { fecha, iniciales } from '../utils/consultas.js'
import { Portada } from './Portada.jsx'

function Fechas({ registro }) {
  return (
    <dl className="fechas grid grid-cols-2 gap-4 text-sm sm:gap-8">
      <div>
        <dt>Fecha de préstamo</dt>
        <dd>
          <time dateTime={registro.inicio}>{fecha(registro.inicio)}</time>
        </dd>
      </div>
      <div>
        <dt>{registro.devuelto ? 'Devolución realizada' : 'Devolución prevista'}</dt>
        <dd>
          <time dateTime={registro.devolucion}>{fecha(registro.devolucion)}</time>
        </dd>
      </div>
    </dl>
  )
}

export function Prestamos({ registros, vacio }) {
  if (!registros.length) return <p className="panel p-6">{vacio}</p>
  return (
    <ul className="panel divide-y divide-linea">
      {registros.map((registro) => {
        const { libro, nombre, id, inicio } = registro
        return (
          <li key={`${libro?.id ?? id}-${inicio}`}>
            <Link className="fila prestamo" to={libro ? `/libros/${libro.id}` : `/usuarios/${id}`}>
              {libro ? (
                <Portada libro={libro} />
              ) : (
                <span className="avatar" aria-hidden="true">
                  {iniciales(nombre)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h3>{libro ? libro.titulo : nombre}</h3>
                {libro && (
                  <>
                    <p>{libro.autor}</p>
                    <p className="mt-1 text-sm text-tenue">ISBN {libro.isbn}</p>
                  </>
                )}
              </div>
              <Fechas registro={registro} />
              <ChevronRight size={18} />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
