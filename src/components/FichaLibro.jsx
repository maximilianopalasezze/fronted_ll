import { DatosLibro, Copias } from './Libro.jsx'
import { Portada } from './Portada.jsx'
import { Prestamos } from './Prestamos.jsx'

export function FichaLibro({ libro }) {
  return (
    <>
      <section className="panel ficha my-6 flex items-stretch">
        <Portada libro={libro} />
        <div className="flex-1 self-center p-6 sm:p-10">
          <DatosLibro libro={libro} detalle />
          <Copias libro={libro} />
        </div>
      </section>
      <h2 className="mb-4">Usuarios con préstamo activo</h2>
      <Prestamos registros={libro.activos} vacio="Todas las copias están disponibles." />
    </>
  )
}
