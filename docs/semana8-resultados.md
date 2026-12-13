# Evidencias verificables de Semana 8 — sumativa PFY2202

La cobertura se calculó con Jest mediante la salida JSON real; no corresponde a estimaciones.

### Resultados reales de Semana 8

| Indicador | Cobertura obtenida | Elementos cubiertos |
|---|---:|---:|
| Sentencias (Stmts) | **96,72 %** | 207/214 |
| Funciones (Funcs) | **94,44 %** | 85/90 |
| Líneas (Lines) | **97,24 %** | 141/145 |
| Ramas (Branches) | **94,08 %** | 159/169 |

**Jest + RTL + MSW:** 38/38 pruebas aprobadas en 4 suites.

**Cypress:** 7 de 7 pruebas E2E ejecutadas y aprobadas en Chrome mediante GitHub Actions.

**ESLint, compilación y despliegue:** consulta [GitHub Actions](https://github.com/maximilianopalasezze/fronted_ll/actions/workflows/semana8-ci.yml).

## Alcance de pruebas
- Cliente REST y GraphQL: validación, caché, concurrencia, errores y reintentos.
- React Testing Library: navegación, filtros, catálogo, detalles, agregar a Mi plan, registrar sesiones.
- Cypress: siete recorridos reales en Chrome, incluyendo movilidad, persistencia y un error 500 controlado.
- MSW: mismo servidor simulado en navegador y Node/JSDOM; las respuestas de error de pruebas no aparecen en el mock de producción.

## Cómo reproducir

```bash
npm ci
npm run lint:ci
npm test
npm run test:e2e:ci
```

Informe visual: artefacto `semana8-cobertura-jest`. Capturas/vídeos: `semana8-evidencias-cypress`.