import { libros, lectores, prestamos } from '../../src/data/biblioteca'

const obra = libros.find((item) => item.id === 'soledad')
const persona = lectores.find((item) => item.id === 'ana')
const novela = obra.genero
const tarjetas = () => cy.findAllByRole('article')
const buscar = () => cy.findByRole('searchbox')
const irAUsuarios = () =>
  cy
    .findByRole('navigation')
    .findByRole('link', { name: /usuarios/i })
    .click()
const abrirObra = () => cy.findByRole('link', { name: obra.titulo }).click()
const cabecera = (nombre) => cy.findByRole('heading', { level: 1, name: nombre }).should('be.visible')
const captura = (nombre) => {
  if (!Cypress.env('cobertura')) cy.screenshot(nombre, { capture: 'viewport' })
}

describe('Biblioteca pública de solo lectura', () => {
  it('entra sin login y muestra la identidad, las copias y los lectores de una obra', () => {
    cy.visit('/')
    const activos = prestamos.filter((p) => p.libroId === obra.id && !p.devuelto)
    cy.findByRole('article', { name: obra.titulo }).within(() => {
      cy.contains(obra.autor).should('exist')
      cy.contains(obra.isbn).should('be.visible')
      cy.contains(new RegExp(obra.copias - activos.length + ' disponible')).should('be.visible')
      cy.contains(new RegExp(activos.length + ' prestada')).should('be.visible')
      for (const p of activos) {
        cy.findByRole('link', { name: lectores.find((u) => u.id === p.lectorId).nombre }).should(
          'be.visible',
        )
      }
    })
    cy.findByRole('article', { name: obra.titulo })
      .findByRole('img')
      .should('be.visible')
      .and((imagen) => {
        expect(imagen[0].naturalWidth).to.be.greaterThan(0)
      })
    captura('01-catalogo')
  })

  it('limita el género y oculta los ejemplares agotados al activar el filtro', () => {
    cy.visit('/')
    cy.findByRole('combobox').select(novela)
    const obras = libros.filter((libro) => libro.genero === novela).slice(0, 10)
    tarjetas().should('have.length', obras.length)
    for (const libro of obras) cy.findByRole('article', { name: libro.titulo }).should('exist')
    cy.findByRole('switch').click().should('have.attr', 'aria-checked', 'true')
    cy.findByRole('article', { name: libros.find((l) => l.id === 'casa').titulo }).should('not.exist')
    cy.findByRole('article', { name: obra.titulo }).should('exist')
    captura('02-filtro')
  })

  it('busca sin tildes, cambia a lista y se recupera de una búsqueda vacía', () => {
    cy.visit('/')
    buscar().type('garcia marquez')
    tarjetas().should('have.length', libros.filter((l) => l.autor === obra.autor).length)
    cy.findByRole('button', { name: /lista/i }).click().should('have.attr', 'aria-pressed', 'true')
    buscar().clear().type('xyz-inexistente')
    tarjetas().should('not.exist')
    cy.findByRole('button', { name: /limpiar filtros/i }).click()
    buscar().should('have.value', '').type(obra.isbn)
    tarjetas().should('have.length', 1)
    abrirObra()
    cabecera(obra.titulo)
  })

  it('recorre libro, usuario y fechas de devolución sin confundir las copias devueltas', () => {
    cy.visit('/')
    abrirObra()
    cabecera(obra.titulo)
    const vigente = prestamos.find((p) => p.lectorId === persona.id && p.libroId === obra.id)
    cy.findByRole('link', { name: new RegExp(persona.nombre) }).within(() => {
      cy.get('time').first().should('have.attr', 'datetime', vigente.inicio)
      cy.get('time').last().should('have.attr', 'datetime', vigente.devolucion)
    })
    captura('03-ficha-libro')
    cy.findByRole('link', { name: new RegExp(persona.nombre) }).click()
    cabecera(persona.nombre)
    cy.contains(obra.isbn).should('be.visible')
    captura('04-prestamos')
    const devuelto = prestamos.find((p) => p.lectorId === persona.id && p.devuelto)
    const titulo = libros.find((l) => l.id === devuelto.libroId).titulo
    cy.findByRole('link', { name: new RegExp(titulo) }).click()
    cabecera(titulo)
    cy.findByRole('link', { name: new RegExp(persona.nombre) }).should('not.exist')
  })

  it('encuentra un usuario sin préstamos activos y vuelve al directorio', () => {
    cy.visit('/')
    irAUsuarios()
    const lector = lectores.find((u) => u.id === 'martin')
    cy.findByRole('link', { name: persona.nombre }).should('be.visible')
    captura('05-usuarios')
    buscar().type('martin')
    cy.findByRole('link', { name: lector.nombre }).click()
    cabecera(lector.nombre)
    cy.findByRole('heading', { name: /0 préstamo/i }).should('be.visible')
    cy.findByRole('link', { name: /volver/i }).click()
    buscar().should('have.value', 'martin')
    cy.findByRole('button', { name: /limpiar búsqueda/i }).click()
    cy.findByRole('link', { name: persona.nombre }).should('exist')
  })

  it('abre el detalle directo, actualiza y permite regresar al catálogo', () => {
    cy.visit('/#/libros/' + obra.id)
    cabecera(obra.titulo)
    cy.findByRole('button', { name: /actualizar/i }).click()
    cy.findByRole('status').should('not.exist')
    cy.findByRole('link', { name: /volver/i }).click()
    tarjetas().should('not.have.length', 0)
  })

  it('mantiene la navegación y las fichas dentro del ancho móvil', () => {
    cy.viewport(375, 812)
    cy.visit('/')
    cy.findByRole('article', { name: obra.titulo }).should('be.visible')
    const sinDesborde = () =>
      cy.document().should((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth)
      })
    sinDesborde()
    captura('06-movil')
    abrirObra()
    cabecera(obra.titulo)
    sinDesborde()
    irAUsuarios()
    cy.findByRole('link', { name: persona.nombre }).should('be.visible')
    sinDesborde()
  })

  it('permite salir de una ruta desconocida', () => {
    cy.visit('/#/ruta-inexistente')
    cy.contains('404').should('be.visible')
    cy.findByRole('link', { name: /volver/i }).click()
    cy.findByRole('article', { name: obra.titulo }).should('exist')
  })

  it('se recupera del primer HTTP 500 sin exponer un simulador en la aplicación', () => {
    let solicitudes = 0
    cy.visit('/', {
      onBeforeLoad(win) {
        const original = win.fetch.bind(win)
        cy.stub(win, 'fetch').callsFake((recurso, opciones) => {
          if (String(recurso.url ?? recurso).endsWith('/api/libros')) {
            solicitudes += 1
            if (solicitudes === 1) return Promise.resolve(win.Response.json({}, { status: 500 }))
          }
          return original(recurso, opciones)
        })
      },
    })
    cy.findByRole('alert').should('contain.text', '500')
    cy.findByRole('button', { name: /reintentar/i }).click()
    cy.findByRole('article', { name: obra.titulo }).should('be.visible')
    cy.findByRole('alert').should('not.exist')
    cy.then(() => expect(solicitudes).to.equal(2))
  })
})
