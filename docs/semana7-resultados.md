# Evidencias verificables de calidad — Semana 7

## Ejecución automatizada

### Resultados verificados de Semana 7

| Indicador | Cobertura real | Elementos cubiertos |
|---|---:|---:|
| Sentencias (Stmts) | 97,34 % | 183/188 |
| Funciones (Funcs) | 94,28 % | 66/70 |
| Líneas (Lines) | 97,22 % | 140/144 |
| Ramas (Branches) | 92,69 % | 165/178 |

**Jest:** 33/33 pruebas aprobadas en 4 suites.

**Cypress:** 6 recorridos E2E definidos y ejecutados en Chrome desde GitHub Actions.

Informe completo en [GitHub Actions](https://github.com/maximilianopalasezze/fronted_ll/actions/workflows/semana7-ci.yml) y en el artefacto `semana7-cobertura-jest`.

## Alcance de las comprobaciones

- Jest + React Testing Library: interacciones, filtros, componentes, caché y errores.
- MSW 2: simula REST GET destinos y GraphQL POST para vuelos y hoteles.
- Cypress 13: navegación, filtros, detalle, selección y resumen, actualización, móvil y página 404.
- ESLint: reglas de JavaScript, uso de variables y reglas de hooks de React.
- Capturas y vídeos Cypress: disponibles en el artefacto `semana7-evidencias-cypress` del mismo workflow.

## Cómo reproducir

```bash
npm ci
npm run lint:ci
npm test
npm run test:e2e:ci
```

La cobertura incluye `src/**/*.{js,jsx}`, salvo el arranque del navegador y el adaptador del Service Worker, verificados mediante navegador. El umbral CI exige mínimo 90 % en cada una de las tres métricas obligatorias.
