import { graphql as ejecutar, buildSchema } from 'graphql'
import { http, HttpResponse } from 'msw'
import { lectores, libros } from '../data/biblioteca.js'
import { fichaLibro, fichaUsuario } from './modelo.js'

// El esquema omite Mutation. GraphQL valida variables, campos y selecciones.
const schema = buildSchema(`
  type Obra {
    id: ID!, titulo: String!, autor: String!, isbn: String!, genero: String!, portada: String!
  }
  type Prestamo {
    libro: Obra!, inicio: String!, devolucion: String!, devuelto: Boolean!
  }
  type Usuario { id: ID!, nombre: String!, historial: [Prestamo!]! }
  type Solicitante { id: ID!, nombre: String!, inicio: String!, devolucion: String! }
  type Libro {
    id: ID!, titulo: String!, autor: String!, isbn: String!, genero: String!, portada: String!,
    copias: Int!, disponibles: Int!, activos: [Solicitante!]!
  }
  type Query { usuarios: [Usuario!]!, libro(id: ID!): Libro }
`)

const rootValue = {
  usuarios: () => lectores.map(fichaUsuario),
  libro: ({ id }) => {
    const libro = libros.find((item) => item.id === id)
    return libro ? fichaLibro(libro) : null
  },
}

export const handlers = [
  http.get('*/api/libros', () => HttpResponse.json(libros.map(fichaLibro))),
  http.post('*/graphql', async ({ request }) => {
    const { query, variables, operationName } = await request.json()
    const resultado = await ejecutar({
      schema,
      rootValue,
      source: query,
      variableValues: variables,
      operationName,
    })
    return HttpResponse.json(resultado)
  }),
]
