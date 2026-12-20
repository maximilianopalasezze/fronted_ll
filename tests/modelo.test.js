import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { lectores, libros, prestamos } from '../src/data/biblioteca.js'
import { fichaLibro, fichaUsuario } from '../src/mocks/modelo.js'
import { esCatalogo, esDirectorio, esLibro } from '../src/store/contratos.js'
import {
  activos,
  cantidad,
  fecha,
  filtrarLibros,
  iniciales,
  normalizar,
  resumen,
} from '../src/utils/consultas.js'

const catalogo = libros.map(fichaLibro)
const directorio = lectores.map(fichaUsuario)
const filtros = { termino: '', genero: '', disponibles: false }
const ejemplo = catalogo[0]

describe('Coherencia del inventario y los historiales', () => {
  test('los totales se derivan de copias y préstamos vigentes de la misma colección', () => {
    const vigentes = prestamos.filter((p) => !p.devuelto)
    const copias = libros.reduce((total, libro) => total + libro.copias, 0)
    expect(esCatalogo(catalogo)).toBe(true)
    expect(esDirectorio(directorio)).toBe(true)
    expect(resumen(catalogo)).toEqual({
      titulos: libros.length,
      prestadas: vigentes.length,
      disponibles: copias - vigentes.length,
    })
    expect(directorio.flatMap(activos)).toHaveLength(vigentes.length)
    expect(resumen([])).toEqual({ titulos: 0, prestadas: 0, disponibles: 0 })
  })

  test('cada copia prestada identifica al mismo lector y fechas en ambas vistas', () => {
    for (const libro of catalogo) {
      expect(libro.activos.length + libro.disponibles).toBe(libro.copias)
      for (const { id, inicio, devolucion } of libro.activos) {
        const usuario = directorio.find((persona) => persona.id === id)
        expect(activos(usuario)).toContainEqual(
          expect.objectContaining({
            inicio,
            devolucion,
            libro: expect.objectContaining({ isbn: libro.isbn }),
          }),
        )
      }
    }
  })

  test('al devolver una copia permanece en el historial y se libera en el catálogo', () => {
    const registro = prestamos.find((p) => p.devuelto)
    const usuario = directorio.find((u) => u.id === registro.lectorId)
    const libro = catalogo.find((l) => l.id === registro.libroId)
    expect(usuario.historial.some((p) => p.libro.id === libro.id && p.devuelto)).toBe(true)
    expect(libro.activos.map((p) => p.id)).not.toContain(usuario.id)
  })

  test.each([
    null,
    { ...ejemplo, isbn: '123' },
    { ...ejemplo, copias: -1 },
    { ...ejemplo, disponibles: 999 },
    { ...ejemplo, activos: [{}] },
    { ...ejemplo, activos: null },
  ])('rechaza un libro incoherente %#', (valor) => {
    expect(esLibro(valor)).toBe(false)
  })

  test('detecta fechas invertidas y usuarios sin nombre', () => {
    const registro = directorio[0].historial[0]
    expect(
      esDirectorio([{ ...directorio[0], historial: [{ ...registro, inicio: '2099-01-01' }] }]),
    ).toBe(false)
    expect(esDirectorio([{ ...directorio[0], nombre: '  ' }])).toBe(false)
  })
})

describe('Límite, búsqueda y presentación', () => {
  test('ningún género supera diez resultados incluso si existen más de diez coincidencias', () => {
    const obras = ['A', 'B'].flatMap((genero) =>
      Array.from({ length: 14 }, (_, i) => ({
        ...ejemplo,
        genero,
        titulo: 'Libro ' + i,
      })),
    )
    expect(filtrarLibros(obras, filtros)).toHaveLength(20)
    expect(filtrarLibros(obras, { ...filtros, genero: 'A' })).toHaveLength(10)
    expect(filtrarLibros(obras, { ...filtros, termino: 'Libro 13' })).toHaveLength(2)
  })

  test('combina disponibilidad y género sin modificar el catálogo original', () => {
    const genero = catalogo.find((l) => l.disponibles === 0).genero
    const resultado = filtrarLibros(catalogo, { ...filtros, genero, disponibles: true })
    expect(resultado.length).toBeGreaterThan(0)
    expect(resultado.every((l) => l.genero === genero && l.disponibles > 0)).toBe(true)
    expect(catalogo.some((l) => l.disponibles === 0)).toBe(true)
  })

  test.each(['  CIEN ANOS ', 'garcia marquez', '978-0-307-47472-8'])('acepta %s', (termino) => {
    expect(filtrarLibros(catalogo, { ...filtros, termino })).toContain(ejemplo)
  })

  test('formatea valores y fechas sin retroceder un día en Chile', () => {
    expect(normalizar(' SofÍA ')).toBe('sofia')
    expect(fecha('2026-12-01')).toMatch(/^1\D/)
    expect(iniciales('Ana Torres')).toBe('AT')
    expect(cantidad(1, 'libro')).toBe('1 libro')
    expect(cantidad(0, 'libro')).toBe('0 libros')
    expect(cantidad(2, 'autor', 'autores')).toBe('2 autores')
  })
})

test('el catálogo usa una portada JPEG local y diferente para cada ISBN', () => {
  expect(new Set(libros.map((l) => l.isbn)).size).toBe(libros.length)
  for (const libro of libros) {
    expect(libro.portada).toBe(`./portadas/${libro.isbn}.jpg`)
    const bytes = readFileSync(resolve('public', libro.portada))
    expect(Array.from(bytes.subarray(0, 3))).toEqual([255, 216, 255])
  }
})
