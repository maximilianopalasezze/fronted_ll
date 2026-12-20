import { BookMarked, BookOpen, Library, UsersRound } from 'lucide-react'
import { cantidad, resumen, activos } from '../utils/consultas.js'

export function Resumen({ libros, usuarios }) {
  const totales = libros && resumen(libros)
  const datos = libros
    ? [
        [Library, cantidad(totales.titulos, 'título')],
        [BookOpen, cantidad(totales.disponibles, 'copia disponible', 'copias disponibles')],
        [BookMarked, cantidad(totales.prestadas, 'en préstamo', 'en préstamo')],
      ]
    : [
        [UsersRound, cantidad(usuarios.length, 'usuario')],
        [BookMarked, cantidad(usuarios.flatMap(activos).length, 'préstamo activo', 'préstamos activos')],
      ]
  return (
    <section className="hero" aria-label="Resumen general">
      <div>
        <h1>{libros ? 'Catálogo de libros' : 'Usuarios y préstamos'}</h1>
        <ul className="flex-wrap gap-y-2">
          {datos.map(([Icono, nombre]) => (
            <li className="flex items-center gap-2" key={nombre}>
              <Icono size={19} />
              {nombre}
            </li>
          ))}
        </ul>
      </div>
      <img src="./lectura.svg" alt="" />
    </section>
  )
}
