/** Cypress E2E real: MSW activo, React Router, planes persistentes, móvil y errores. */
describe('Impulso Fit — semana 8 sumativa',()=>{
  it('1. carga el inicio, consulta REST y navega a entrenamientos',()=>{
    cy.visit('/');
    cy.contains('h1','Tu progreso empieza hoy').should('be.visible');
    cy.contains('h3','Fuerza total').should('be.visible');
    cy.get('a[href="#/entrenamientos/fuerza-total"]').should('exist');
    cy.screenshot('01-inicio-rest');
    cy.contains('a','Explorar entrenamientos').click();
    cy.contains('h1','Explora entrenamientos').should('be.visible');
    cy.contains('6 entrenamientos encontrados').should('be.visible');
  });
  it('2. filtra por texto y categoría y muestra el estado sin resultados',()=>{
    cy.visit('/#/entrenamientos');
    cy.contains('6 entrenamientos encontrados').should('be.visible');
    cy.get('input[type="search"]').type('movilidad');
    cy.contains('1 entrenamientos encontrados').should('be.visible');
    cy.contains('h3','Movilidad consciente').should('be.visible');
    cy.get('input[type="search"]').clear();
    cy.get('#categoria').select('Fuerza');
    cy.contains('3 entrenamientos encontrados').should('be.visible');
    cy.get('input[type="search"]').type('algo-inexistente');
    cy.contains('No encontramos entrenamientos').should('be.visible');
    cy.screenshot('02-filtros-y-vacio');
  });
  it('3. consulta GraphQL y visualiza ejercicios, repeticiones y calorías',()=>{
    cy.visit('/#/entrenamientos/piernas-gluteos');
    cy.contains('h1','Piernas y glúteos').should('be.visible');
    cy.contains('Sentadilla goblet').should('be.visible');
    cy.contains('4 × 10').should('be.visible');
    cy.contains('310').should('be.visible');
    cy.screenshot('03-detalle-graphql');
  });
  it('4. agrega rutina al plan, registra sesión, persiste y permite quitarla',()=>{
    cy.visit('/#/entrenamientos/fuerza-total');
    cy.contains('Sentadilla con mancuerna').should('be.visible');
    cy.contains('button','Agregar a mi plan').click();
    cy.contains('button','Ya está en mi plan').should('be.disabled');
    cy.contains('a','Ver mi plan').click();
    cy.contains('h1','Mi plan de entrenamiento').should('be.visible');
    cy.contains('button','Marcar completado').click();
    cy.contains('1 sesiones completadas').should('be.visible');
    cy.reload();
    cy.contains('1 sesiones completadas').should('be.visible');
    cy.screenshot('04-plan-persistencia');
    cy.get('button[aria-label="Quitar Fuerza total"]').click();
    cy.contains('Tu plan está vacío').should('be.visible');
  });
  it('5. en móvil navega con el menú y muestra rutina sin overflow',()=>{
    cy.viewport(375,812);
    cy.visit('/');
    cy.get('button[aria-label="Abrir menú"]').should('be.visible').click();
    cy.get('nav[aria-label="Menú móvil"]').contains('Entrenamientos').click();
    cy.contains('6 entrenamientos encontrados').should('be.visible');
    cy.get('a[href="#/entrenamientos/cardio-activo"]').click();
    cy.contains('Marcha rápida').should('be.visible');
    cy.document().then(d=>expect(d.documentElement.scrollWidth).to.be.at.most(377));
    cy.screenshot('05-responsive-375x812');
  });
  it('6. una ruta incorrecta muestra 404 y vuelve a Inicio',()=>{
    cy.visit('/#/pagina-invalida');
    cy.contains('h1','Página no encontrada').should('be.visible');
    cy.contains('a','Volver al inicio').click();
    cy.contains('h1','Tu progreso empieza hoy').should('be.visible');
    cy.screenshot('06-ruta-404');
  });
  it('7. un fallo HTTP 500 desde MSW informa error y se recupera al reintentar',()=>{
    cy.visit('/#/entrenamientos');
    cy.contains('6 entrenamientos encontrados').should('be.visible');
    cy.window().its('__fitnessTestApi').should('exist');
    cy.window().then(w=>w.__fitnessTestApi.fallarLista());
    cy.contains('button','Actualizar').click();
    cy.get('[role="alert"]').should('contain.text','No pudimos cargar entrenamientos');
    cy.screenshot('07-error-500');
    cy.window().then(w=>w.__fitnessTestApi.restaurar());
    cy.contains('button','Reintentar').click();
    cy.contains('6 entrenamientos encontrados').should('be.visible');
    cy.get('[role="alert"]').should('not.exist');
    cy.screenshot('07-recuperacion');
  });
});
