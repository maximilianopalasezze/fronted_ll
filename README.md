# Andes Viajes — Semana 7 | Calidad de componentes frontend

**Autor:** Maximiliano Palasezze · **Curso:** PFY2202 · **Actividad:** Garantizando la calidad en componentes frontend.

**Código:** https://github.com/maximilianopalasezze/fronted_ll/tree/semana-7

**Aplicación publicada:** https://maximilianopalasezze.github.io/fronted_ll/semana7/

**Pruebas y reportes:** https://github.com/maximilianopalasezze/fronted_ll/actions/workflows/semana7-ci.yml

## Descripción de la aplicación

Andes Viajes permite explorar seis destinos, buscar por ciudad, país o actividad, filtrar por región y consultar vuelos/hoteles de muestra. El usuario puede seleccionar un vuelo y un hotel, revisar su resumen y limpiar la selección, sin realizar reservas reales.

**Tecnologías:** React 18, React Router, Vite 5, Tailwind CSS 4, MSW 2 para servicios REST y GraphQL simulados, Jest, React Testing Library, Cypress 13 y ESLint 9.

## Instalación

Requiere **Node.js 20 o superior**, navegador Google Chrome o Chromium para los tests E2E.

```bash
git clone --branch semana-7 --single-branch https://github.com/maximilianopalasezze/fronted_ll.git
cd fronted_ll
npm ci
npm run dev
```

Para trabajar con un repositorio ya clonado:

```bash
git fetch origin
git switch --track origin/semana-7
npm ci
```

Si la rama local ya existe, usa `git switch semana-7` y `git pull --ff-only origin semana-7`.

## Pruebas: pasos de ejecución

```bash
npm run lint:ci       # ESLint: errores de JS, variables y reglas React
npm test              # Jest + React Testing Library + MSW con cobertura
npm run test:legacy   # Integraciones heredadas
npm run build         # Compila React y MSW
npm run test:e2e:ci   # Inicia Vite y ejecuta Cypress automáticamente en Chrome
npm run test:e2e:open # Interfaz interactiva de Cypress (ejecutar dev aparte)
```

### Cobertura y evidencia visible para el docente

**Nivel CL de la pauta:** 90 % de cobertura. **Mínimo instrucción Semana 7:** 60 % en Stmts, Funcs y Lines. El umbral de Jest exige 90 % en cada indicador. La medición incluye los módulos de `src` y excluye únicamente `main.jsx` y `mocks/browser.js`, cuya integración se verifica en navegador.

<!-- SEMANA7_RESULTADOS_INICIO -->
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

<!-- SEMANA7_RESULTADOS_FIN -->

El reporte con cifras se conserva en [docs/semana7-resultados.md](docs/semana7-resultados.md) y los archivos HTML/JSON completos se pueden descargar desde los artefactos de [GitHub Actions](https://github.com/maximilianopalasezze/fronted_ll/actions/workflows/semana7-ci.yml).

### Seis escenarios E2E automatizados con Cypress

| # | Caso | Qué se comprueba |
|---|---|---|
| 1 | Inicio y catálogo | Renderizado, tres destinos destacados, navegar al catálogo |
| 2 | Búsqueda y región | Filtro sin tildes, combinación de filtros y estado vacío |
| 3 | Elección de viaje | Detalle Roma, vuelo, hotel, resumen y limpieza |
| 4 | Datos dinámicos | Acceso directo a Cusco, refresco REST/GraphQL sin ocultar datos |
| 5 | Responsive | Menú de móvil (375×812), destinos y ancho de pantalla |
| 6 | Ruta incorrecta | Página 404 y retorno al inicio sin recarga |

Los seis casos viven en [cypress/e2e/andes-viajes.cy.js](cypress/e2e/andes-viajes.cy.js). Se ejecutan en navegador real con MSW, no con respuestas manuales de Cypress. Los vídeos y capturas están disponibles en el artefacto `semana7-evidencias-cypress` de Actions.

### Servicios simulados

- REST: `GET /api/destinos`, devuelve catálogo de seis destinos.
- GraphQL: `POST /graphql`, operación `ObtenerOpcionesDestino`, devuelve vuelos y hoteles únicamente para el destino indicado.
- En desarrollo y GitHub Pages, `src/main.jsx` inicia MSW antes de montar React.
- Los servicios viven en `src/services/viajesApi.js` y su hook reutilizable usa `useReducer` para estados de carga, error y reintento.

## Estructura del proyecto

```text
src/                       Aplicación React (páginas, componentes, hooks, servicios)
src/mocks/                 Simulación HTTP REST y GraphQL con MSW
tests/jest/                Pruebas unitarias e integración Jest + RTL
cypress/e2e/               Seis recorridos Cypress de extremo a extremo
cypress.config.cjs         Configuración de Cypress
eslint.config.js           Reglas de linting
jest.config.cjs            Umbrales de cobertura >=90% por indicador
scripts/generar-reporte-semana7.mjs  Registra métricas de cobertura REALES
docs/semana7-resultados.md Informe de cobertura y ejecución de GitHub Actions
docs/semana7-evaluacion.md Matriz de rúbrica y evidencias
.github/workflows/semana7-ci.yml  CI/CD con artefactos e informe persistente
```

### Comentarios del profesor de Semana 6 atendidos

La evaluación anterior destacó Jest, RTL y MSW pero observó que **no bastaba declarar un umbral: había que mostrar los porcentajes concretos y resultados de las pruebas en la entrega**. Por eso Semana 7 genera `docs/semana7-resultados.md`, actualiza este README con los porcentajes medidos, conserva el reporte HTML/JSON y adjunta los vídeos/capturas de los casos Cypress a GitHub Actions.

### Compatibilidad entre navegadores

Se automatiza la ejecución real en Chrome. La compatibilidad manual en Firefox y Vivaldi se documenta según la pauta en [docs/semana7-evaluacion.md](docs/semana7-evaluacion.md). No se afirma que esas pruebas se han vuelto a ejecutar sin nuevas capturas.

**Entrega:** compartir con el docente la URL de la rama [semana-7](https://github.com/maximilianopalasezze/fronted_ll/tree/semana-7). En el enunciado aparece un formato de nombre distinto para el repositorio; se conservó el repositorio histórico `fronted_ll` con ramas independientes según el flujo acordado.
