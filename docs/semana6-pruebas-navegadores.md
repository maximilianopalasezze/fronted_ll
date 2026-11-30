# Semana 6 — controles y evidencias PFY2202

## Criterios de evaluación

| Criterio | Puntaje | Cómo demostrarlo |
|---|---:|---|
| Jest | 25 | `npm test` y `jest.config.cjs` |
| React Testing Library | 25 | `tests/jest/*.test.jsx` con interacciones reales |
| Cobertura >50% | 50 | `npm run test:coverage`; Statements, Functions y Lines deben superar 50% individualmente |

Los umbrales en Jest son exigibles por CI. El reporte `coverage/coverage-summary.json` y la vista HTML de cobertura se guardan como artefacto de GitHub Actions. La medición abarca el código fuente `src`; excluye solo el arranque del navegador y el adaptador del worker que se verifican con pruebas E2E.

## Matriz de navegadores: retroalimentación del profesor de Semana 5

Las capturas reales deben identificar navegador, URL y resolución. Jest/JSDOM no sustituye un navegador real.

| Navegador | Resolución | Escenarios | Evidencia |
|---|---|---|---|
| Firefox | 1440×900 | Catálogo, filtros, Roma, REST/GraphQL 200 | Captura real |
| Firefox | 375×812 | Menú, detalle de vuelos/hoteles sin overflow | Captura real |
| Vivaldi | 1440×900 | Catálogo, detalle, actualización | Captura real |
| Vivaldi | 375×812 | Menú responsive, tarjetas, scroll horizontal ausente | Captura real |

Conservar capturas en `docs/evidencias/semana6/` si la entrega requiere adjuntos; no declarar pruebas manuales no ejecutadas.

## Casos automatizados

- Datos de seis destinos y relaciones con opciones de vuelo/hotel.
- REST GET y GraphQL POST interceptados por MSW y errores de red/servidor.
- Cliente HTTP: caché/deduplicación, validaciones, errores y variables de GraphQL.
- React Router, filtros con tildes, navegación de detalle y página 404.
- Estados accesibles, botones de reintento, menú responsive.
- Hook con `useReducer`: actualización conservando datos y descarte de respuestas antiguas.
- Capturas automáticas en Chromium en desarrollo y compilación de producción.

```bash
npm install
npm test
npm run test:legacy
npm run build
npm run test:browser
```

Entrega: rama `semana-6` y página `https://maximilianopalasezze.github.io/fronted_ll/semana6/`.
