import { ArrowUpRight, UserRound } from 'lucide-react'
import { Link } from 'react-router'
import { cantidad } from '../utils/consultas.js'
import { Portada } from './Portada.jsx'

export function DatosLibro({ libro, detalle = false }) {
  return (
    <>
      <p className="etiqueta">{libro.genero}</p>
      {detalle ? (
        <h1 className="mt-3">{libro.titulo}</h1>
      ) : (
        <h3 className="mt-1.5">
          <Link className="enlace-libro" to={`/libros/${libro.id}`}>
            {libro.titulo}
          </Link>
        </h3>
      )}
      <p className="mt-1 text-[.96rem]">{libro.autor}</p>
      <p className="mt-2 text-sm tabular-nums text-tenue">ISBN {libro.isbn}</p>
    </>
  )
}

export function Copias({ libro }) {
  return (
    <div className="copias flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold">
      <span className={libro.disponibles ? 'disponible' : 'agotado'}>
        {cantidad(libro.disponibles, 'disponible')}
      </span>
      <span>{cantidad(libro.activos.length, 'prestada')}</span>
    </div>
  )
}

export function TarjetaLibro({ libro }) {
  return (
    <article className="panel tarjeta" aria-label={libro.titulo}>
      <Portada libro={libro} />
      <div className="datos min-w-0 flex-1">
        <div className="flex-1">
          <DatosLibro libro={libro} />
        </div>
        <Copias libro={libro} />
        <div className="lectores flex items-start gap-2 text-sm text-tenue">
          <UserRound className="mt-0.5" size={16} />
          {libro.activos.length ? (
            <p>
              {libro.activos.map((persona, i) => (
                <span key={persona.id}>
                  {i > 0 && ', '}
                  <Link className="relative z-10 hover:underline" to={`/usuarios/${persona.id}`}>
                    {persona.nombre}
                  </Link>
                </span>
              ))}
            </p>
          ) : (
            'Sin préstamos activos'
          )}
        </div>
      </div>
      <ArrowUpRight className="flecha" size={18} />
    </article>
  )
}
