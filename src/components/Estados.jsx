import { AlertCircle, ArrowLeft, LoaderCircle, RefreshCw, SearchX } from 'lucide-react'
import { Link } from 'react-router'

export function Consulta({ consulta, children }) {
  const { error, isFetching, refetch, currentData } = consulta
  const sinDatos = currentData === undefined
  return (
    <>
      {isFetching && (
        <p role="status" className="my-4 flex items-center gap-2 text-verde">
          <LoaderCircle className="motion-safe:animate-spin" size={20} />
          {sinDatos ? 'Cargando…' : 'Actualizando…'}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="my-5 flex flex-wrap items-center gap-3 rounded-2xl bg-orange-50 p-5 text-orange-950"
        >
          <AlertCircle size={21} />
          <span>{error}</span>
          <button className="accion" onClick={refetch}>
            Reintentar
          </button>
        </div>
      )}
      {!sinDatos && children(currentData)}
    </>
  )
}

export function Actualizar({ consulta }) {
  return (
    <button
      className="boton-icono"
      aria-label="Actualizar datos"
      title="Actualizar datos"
      disabled={consulta.isFetching}
      onClick={consulta.refetch}
    >
      <RefreshCw size={18} />
    </button>
  )
}

export function SinResultados({ limpiar }) {
  return (
    <div className="panel flex flex-col items-center gap-4 py-14 text-center">
      <SearchX size={34} className="text-tenue" />
      <h2>Sin resultados</h2>
      <p>Prueba con otra búsqueda o cambia los filtros.</p>
      <button className="accion" onClick={limpiar}>
        Limpiar filtros
      </button>
    </div>
  )
}

export function Volver({ usuarios = false }) {
  return (
    <Link className="enlace inline-flex items-center gap-2" to={usuarios ? '/usuarios' : '/'}>
      <ArrowLeft size={17} />
      {usuarios ? 'Volver a usuarios' : 'Volver al catálogo'}
    </Link>
  )
}

export function NoEncontrado({ tipo = 'Página' }) {
  return (
    <div className="panel grid place-items-center gap-5 px-4 py-20 text-center">
      <p className="text-tenue">404</p>
      <h1>{tipo === 'Página' ? 'Página no encontrada' : `${tipo} no encontrado`}</h1>
      <Volver usuarios={tipo === 'Usuario'} />
    </div>
  )
}
