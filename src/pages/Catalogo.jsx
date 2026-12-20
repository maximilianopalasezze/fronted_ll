import { useDispatch, useSelector } from 'react-redux'
import { useCatalogoQuery } from '../store/api.js'
import { limpiarCatalogo } from '../store/index.js'
import { cantidad, filtrarLibros } from '../utils/consultas.js'
import { Filtros, Vistas } from '../components/Filtros.jsx'
import { Resumen } from '../components/Resumen.jsx'
import { TarjetaLibro } from '../components/Libro.jsx'
import { Actualizar, Consulta, SinResultados } from '../components/Estados.jsx'

function Resultados({ libros, consulta }) {
  const filtros = useSelector((estado) => estado.filtros)
  const dispatch = useDispatch()
  const resultado = filtrarLibros(libros, filtros)
  const limpiar = () => dispatch(limpiarCatalogo())
  const filtrado = filtros.termino || filtros.genero || filtros.disponibles
  return (
    <>
      <Resumen libros={libros} />
      <Filtros libros={libros} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 aria-live="polite">
          {filtrado
            ? cantidad(resultado.length, 'libro encontrado', 'libros encontrados')
            : 'Todos los libros'}
        </h2>
        <div className="flex items-center gap-2">
          {filtrado && !!resultado.length && (
            <button className="enlace mr-2 text-sm" onClick={limpiar}>
              Limpiar filtros
            </button>
          )}
          <Actualizar consulta={consulta} />
          <Vistas />
        </div>
      </div>
      {resultado.length ? (
        <div className={filtros.vista} data-cy="resultados">
          {resultado.map((libro) => (
            <TarjetaLibro key={libro.id} libro={libro} />
          ))}
        </div>
      ) : (
        <SinResultados limpiar={limpiar} />
      )}
    </>
  )
}

export function Catalogo() {
  const consulta = useCatalogoQuery()
  return (
    <Consulta consulta={consulta}>
      {(libros) => <Resultados libros={libros} consulta={consulta} />}
    </Consulta>
  )
}
