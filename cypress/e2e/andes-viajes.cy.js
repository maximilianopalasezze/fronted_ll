/**
 * Semana 7 — pruebas E2E reales (Cypress + navegador Chrome).
 * No sustituimos servicios con cy.intercept: la página utiliza MSW como en producción.
 * Capturas y vídeos son artefactos de GitHub Actions y evidencia de cada flujo.
 */
describe('Andes Viajes — recorridos principales E2E', () => {
  it('1. muestra el inicio, tres destinos destacados y navega al catálogo', () => {
    cy.visit('/');
    cy.contains('h1', 'Tu próximo viaje').should('be.visible');
    cy.get('img[alt^="Globo terráqueo"]').should('have.prop', 'complete', true);
    cy.get('a[href="#/destinos/paris"]').should('exist');
    cy.get('a[href="#/destinos/roma"]').should('exist');
    cy.get('a[href="#/destinos/tokio"]').should('exist');
    cy.screenshot('01-inicio-y-destinos');
    cy.contains('a', 'Explorar destinos').click();
    cy.contains('h1', 'Explora nuestros destinos').should('be.visible');
    cy.contains('6 destinos encontrados').should('be.visible');
  });

  it('2. filtra destinos por texto sin tildes y región, incluyendo el estado vacío', () => {
    cy.visit('/#/destinos');
    cy.contains('6 destinos encontrados').should('be.visible');
    cy.get('input[type="search"]').type('cancun');
    cy.contains('1 destinos encontrados').should('be.visible');
    cy.contains('h3', 'Cancún').should('be.visible');
    cy.get('input[type="search"]').clear();
    cy.get('select#region').select('Europa');
    cy.contains('3 destinos encontrados').should('be.visible');
    cy.contains('h3', 'Roma').should('be.visible');
    cy.get('input[type="search"]').type('islandia');
    cy.contains('No encontramos destinos').should('be.visible');
    cy.screenshot('02-filtros-y-estado-vacio');
  });

  it('3. navega al detalle, elige vuelo y hotel, muestra resumen y permite limpiarlo', () => {
    cy.visit('/#/destinos');
    cy.get('a[href="#/destinos/roma"]').should('be.visible').click();
    cy.contains('h1', 'Roma').should('be.visible');
    cy.contains('Vuelos disponibles').should('be.visible');
    cy.contains('Hoteles disponibles').should('be.visible');
    cy.contains('ITA Airways').should('be.visible');
    cy.contains('Roma Centro Suites').should('be.visible');
    cy.contains('button', 'Elegir vuelo').first().click();
    cy.contains('button', 'Elegir hotel').first().click();
    cy.get('section[aria-label="Resumen de tu viaje"]').should('contain.text', 'ITA Airways')
      .and('contain.text', 'Roma Centro Suites');
    cy.contains('¡Selección completa!').should('be.visible');
    cy.screenshot('03-vuelo-hotel-resumen');
    cy.contains('button', 'Limpiar selección').click();
    cy.get('section[aria-label="Resumen de tu viaje"]').should('not.exist');
  });

  it('4. carga un detalle directamente y actualiza REST/GraphQL conservando los datos', () => {
    cy.visit('/#/destinos/cusco');
    cy.contains('h1', 'Cusco').should('be.visible');
    cy.contains('LATAM Airlines').should('be.visible');
    cy.contains('Andes Boutique').should('be.visible');
    cy.contains('button', 'Actualizar información').click();
    cy.contains('Actualizando las opciones de viaje').should('be.visible');
    cy.contains('LATAM Airlines').should('be.visible');
    cy.contains('Andes Boutique').should('be.visible');
    cy.screenshot('04-actualizacion-con-datos');
    cy.contains('Actualizando las opciones de viaje').should('not.exist');
  });

  it('5. adapta el menú y las tarjetas a móvil sin desplazamiento horizontal', () => {
    cy.viewport(375, 812);
    cy.visit('/');
    cy.get('button[aria-label="Abrir menú"]').should('be.visible').click();
    cy.get('button[aria-label="Cerrar menú"]').should('have.attr','aria-expanded','true');
    cy.get('header nav').filter(':visible').contains('Destinos').click();
    cy.contains('6 destinos encontrados').should('be.visible');
    cy.get('a[href="#/destinos/roma"]').click();
    cy.contains('h1', 'Roma').should('be.visible');
    cy.contains('Vuelos disponibles').should('be.visible');
    cy.contains('Hoteles disponibles').should('exist');
    cy.document().then(doc => {
      expect(doc.documentElement.scrollWidth).to.be.at.most(377);
    });
    cy.screenshot('05-responsive-375x812');
  });

  it('6. informa una ruta 404 y regresa a Inicio sin recargar', () => {
    cy.visit('/#/direccion-inexistente');
    cy.contains('h1', '404').should('be.visible');
    cy.contains('a', 'Volver al inicio').click();
    cy.contains('h1', 'Tu próximo viaje').should('be.visible');
    cy.screenshot('06-404-regreso');
  });
});
