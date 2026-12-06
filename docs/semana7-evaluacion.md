# Semana 7 — matriz de pauta y evidencias

Actividad: **Garantizando la calidad en componentes frontend**, PFY2202, forma B.

| Criterio de rúbrica | Máximo | Evidencia |
|---|---:|---|
| Configurar y utilizar Jest | 15 | `jest.config.cjs`, `npm test`, CI |
| Usar React Testing Library | 15 | `tests/jest/*.test.jsx`: DOM, navegación y formularios |
| Cobertura unitaria documentada | 20 | `docs/semana7-resultados.md`, `coverage/coverage-summary.json`; objetivo CL 90 % |
| Configurar y utilizar Cypress | 20 | `cypress.config.cjs`, `npm run test:e2e:ci` |
| Crear al menos 4 recorridos E2E | 30 | `cypress/e2e/andes-viajes.cy.js` (seis casos) |

**Requisito mínimo de instrucciones:** 60 % individual en Statements, Functions y Lines. **Meta para el nivel CL:** al menos 90 % de cobertura, según la rúbrica. Jest falla si alguno de los tres indicadores está por debajo del 90 %.

## Escenarios Cypress reales

1. Inicio, destinos destacados y navegación al catálogo.
2. Filtros combinados, tildes y estado sin resultados.
3. Detalle de Roma, elección de vuelo y hotel, resumen y limpieza.
4. Acceso directo a Cusco y refresco REST/GraphQL conservando el listado.
5. Vista móvil 375×812, menú, vuelos y ausencia de desplazamiento horizontal.
6. Página 404 y retorno a inicio.

Cada escenario incluye una captura con identificador. Cypress genera vídeos y GitHub Actions los conserva como artefactos descargables. No se utilizan `cy.intercept` para reemplazar REST/GraphQL: la aplicación prueba el worker real de MSW.

## Pruebas manuales de compatibilidad

El profesor señaló en la Semana 5 la falta de un registro verificable en otros navegadores. Las pruebas automatizadas se ejecutan en **Chrome**; para afirmar compatibilidad con Firefox o Vivaldi, se necesitan capturas de una ejecución real.

Guía:
- Firefox en escritorio: visitar `/semana7/`, entrar a Roma, comprobar vuelos/hoteles y 200 de REST/GraphQL en Red.
- Firefox en 375×812: menú y detalle sin scroll horizontal.
- Vivaldi en escritorio/móvil: repetir catálogo, filtros y detalle.

**No afirmar que esas pruebas manuales se ejecutaron para Semana 7 sin evidencia nueva.** Quien entregue puede adjuntarlas en `docs/evidencias/semana7/`.

## Enlaces

- Código: https://github.com/maximilianopalasezze/fronted_ll/tree/semana-7
- Página: https://maximilianopalasezze.github.io/fronted_ll/semana7/
- CI: https://github.com/maximilianopalasezze/fronted_ll/actions/workflows/semana7-ci.yml
