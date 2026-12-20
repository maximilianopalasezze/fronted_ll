import { lectores, libros, prestamos } from '../data/biblioteca.js'

export function fichaLibro(libro) {
  const activos = prestamos
    .filter((p) => !p.devuelto && p.libroId === libro.id)
    .map(({ lectorId, inicio, devolucion }) => ({
      ...lectores.find((lector) => lector.id === lectorId),
      inicio,
      devolucion,
    }))
  return { ...libro, activos, disponibles: libro.copias - activos.length }
}

export function fichaUsuario(lector) {
  const historial = prestamos
    .filter((p) => p.lectorId === lector.id)
    .map(({ libroId, inicio, devolucion, devuelto }) => ({
      libro: libros.find((libro) => libro.id === libroId),
      inicio,
      devolucion,
      devuelto,
    }))
  return { ...lector, historial }
}
