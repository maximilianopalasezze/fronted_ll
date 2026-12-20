import { ChevronDown, Grid2x2, List, Search, SlidersHorizontal, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { cambiar } from '../store/index.js'

export function Buscador({ usuarios = false }) {
  const campo = usuarios ? 'usuario' : 'termino'
  const valor = useSelector((estado) => estado.filtros[campo])
  const dispatch = useDispatch()
  const buscar = (texto) => dispatch(cambiar({ [campo]: texto }))
  const etiqueta = usuarios ? 'Buscar por nombre de usuario' : 'Buscar por título, autor o ISBN'
  return (
    <div className="control buscador min-w-0">
      <Search size={20} />
      <input
        className="min-w-0 grow outline-none"
        value={valor}
        onChange={(e) => buscar(e.target.value)}
        aria-label={etiqueta}
        placeholder={etiqueta}
        type="search"
      />
      {valor && (
        <button aria-label="Limpiar búsqueda" className="p-1" onClick={() => buscar('')}>
          <X size={18} />
        </button>
      )}
    </div>
  )
}

export function Filtros({ libros }) {
  const { genero, disponibles } = useSelector((estado) => estado.filtros)
  const dispatch = useDispatch()
  const generos = [...new Set(libros.map((libro) => libro.genero))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  )
  return (
    <div role="search" aria-label="Filtrar libros" className="filtros flex items-center">
      <Buscador />
      <div className="control relative">
        <SlidersHorizontal size={18} className="pointer-events-none absolute left-4" />
        <select
          className="h-full w-full cursor-pointer appearance-none outline-none"
          aria-label="Género literario"
          value={genero}
          onChange={(e) => dispatch(cambiar({ genero: e.target.value }))}
        >
          <option value="">Todos los géneros</option>
          {generos.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <ChevronDown size={18} className="pointer-events-none absolute right-4" />
      </div>
      <button
        className="control interruptor"
        role="switch"
        aria-checked={disponibles}
        onClick={() => dispatch(cambiar({ disponibles: !disponibles }))}
      >
        <span aria-hidden="true" />
        Solo disponibles
      </button>
    </div>
  )
}

export function Vistas() {
  const vista = useSelector((estado) => estado.filtros.vista)
  const dispatch = useDispatch()
  return (
    <div
      className="flex gap-1 rounded-xl border border-linea bg-panel p-1"
      role="group"
      aria-label="Presentación de libros"
    >
      {[
        ['cuadricula', 'Cuadrícula', Grid2x2],
        ['lista', 'Lista', List],
      ].map(([id, nombre, Icono]) => (
        <button
          key={id}
          className="boton-icono"
          title={nombre}
          aria-label={nombre}
          aria-pressed={id === vista}
          onClick={() => dispatch(cambiar({ vista: id }))}
        >
          <Icono size={18} />
        </button>
      ))}
    </div>
  )
}
