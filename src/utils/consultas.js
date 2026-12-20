export const MAX_POR_GENERO = 10

export function normalizar(texto) {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function filtrarLibros(libros, { termino, genero, disponibles }) {
  const cuenta = new Map()
  const buscar = normalizar(termino).replace(/[-\s]/g, '')
  return libros.filter((libro) => {
    if (genero && genero !== libro.genero) return false
    if (disponibles && !libro.disponibles) return false
    const coincide = [libro.titulo, libro.autor, libro.isbn].some((valor) =>
      normalizar(valor).replace(/[-\s]/g, '').includes(buscar),
    )
    if (!coincide) return false
    // El límite se aplica al resultado, después de la búsqueda, incluso en «Todos».
    const numero = (cuenta.get(libro.genero) ?? 0) + 1
    cuenta.set(libro.genero, numero)
    return numero <= MAX_POR_GENERO
  })
}

export function resumen(libros) {
  const prestadas = libros.reduce((suma, libro) => suma + libro.activos.length, 0)
  const disponibles = libros.reduce((suma, libro) => suma + libro.disponibles, 0)
  return { titulos: libros.length, prestadas, disponibles }
}

export const activos = (usuario) => usuario.historial.filter((registro) => !registro.devuelto)
export const cantidad = (n, singular, plural = singular + 's') => `${n} ${n === 1 ? singular : plural}`
export const iniciales = (nombre) =>
  nombre
    .split(' ')
    .map((parte) => parte[0])
    .slice(0, 2)
    .join('')

const formato = new Intl.DateTimeFormat('es-CL', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
export const fecha = (iso) => formato.format(new Date(iso))
