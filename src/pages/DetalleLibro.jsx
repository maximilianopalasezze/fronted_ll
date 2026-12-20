import { useParams } from 'react-router'
import { useLibroQuery } from '../store/api.js'
import { Actualizar, Consulta, NoEncontrado, Volver } from '../components/Estados.jsx'
import { FichaLibro } from '../components/FichaLibro.jsx'

export function DetalleLibro() {
  const { id } = useParams()
  const consulta = useLibroQuery(id)
  return (
    <Consulta consulta={consulta}>
      {(libro) =>
        libro ? (
          <>
            <div className="flex items-center justify-between">
              <Volver />
              <Actualizar consulta={consulta} />
            </div>
            <FichaLibro libro={libro} />
          </>
        ) : (
          <NoEncontrado tipo="Libro" />
        )
      }
    </Consulta>
  )
}
