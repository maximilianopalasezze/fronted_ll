import '@testing-library/cypress/add-commands'

// La aplicación de producción no expone funciones para los tests.
afterEach(() => {
  if (Cypress.env('cobertura')) {
    cy.window()
      .its('__coverage__', { log: false })
      .then((datos) => cy.task('cobertura', datos, { log: false }))
  }
})
