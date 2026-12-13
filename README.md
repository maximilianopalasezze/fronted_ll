# Impulso Fit — Evaluación sumativa Semana 8

**Asignatura:** Desarrollo Frontend II (PFY2202) · **Actividad:** Desarrollando componentes frontend con calidad en el código.

**Código fuente:** https://github.com/maximilianopalasezze/fronted_ll/tree/semana-8

**Sitio publicado:** https://maximilianopalasezze.github.io/fronted_ll/semana8/

**Pruebas y evidencias:** https://github.com/maximilianopalasezze/fronted_ll/actions/workflows/semana8-ci.yml

## Funcionalidades de la aplicación

Impulso Fit es una aplicación de seguimiento de entrenamientos desarrollada con React, HTML y CSS. Permite:
- Consultar seis entrenamientos mediante **GET /api/entrenamientos** (REST mock, MSW).
- Filtrar por categoría y buscar por título, nivel y descripción.
- Abrir detalles de cada rutina mediante **POST /graphql**, operación `ObtenerDetalleEntrenamiento`.
- Consultar ejercicios, repeticiones, descansos y calorías estimadas.
- Agregar entrenamientos a **Mi plan**, marcar sesiones como completadas y eliminarlas.
- Conservar el progreso con `localStorage` en el mismo navegador.
- Navegar entre Inicio, Catálogo, Detalle, Mi plan y pantalla 404 con React Router.
- Mostrar estados de carga, errores HTTP y reintentos sin ocultar los datos anteriores.

Los datos y las calorías son ejemplos para la evaluación; no son prescripciones médicas.

## Instalación y ejecución

Requiere **Node.js 20 o superior** y Google Chrome para las pruebas Cypress.

```bash
git clone --branch semana-8 --single-branch https://github.com/maximilianopalasezze/fronted_ll.git
cd fronted_ll
npm ci
npm run dev
```

En una copia del repositorio existente: `git fetch origin`, `git switch --track origin/semana-8` y `npm ci`.

## Pruebas, calidad y cobertura

```bash
npm run lint:ci       # ESLint: errores JavaScript y hooks React
npm test              # Jest + RTL + MSW con cobertura
npm run test:unit     # Jest sin reporte
npm run build         # Compilar Vite y registrar mockServiceWorker
npm run test:e2e:ci   # Iniciar Vite y ejecutar Cypress en Chrome
npm run test:e2e:open # Ejecutar Cypress en modo interactivo (Vite abierto)
```

Las instrucciones exigen **70 % mínimo** en sentencias, funciones y líneas. La rúbrica otorga el nivel máximo con **90 % o más**, por lo que Jest tiene configurado un umbral de 90 % en los tres indicadores. Se miden los archivos `src/**/*.{js,jsx}` excluyendo únicamente el punto de montaje del navegador `src/main.jsx` y el adaptador exclusivo de Service Worker `src/mocks/browser.js`; ambos se ejercitan en Cypress. No se excluyen módulos de negocio, componentes ni cliente HTTP.

### Resultados de cobertura y pruebas comprobados en CI

<!-- SEMANA8_RESULTADOS_INICIO -->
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

<!-- SEMANA8_RESULTADOS_FIN -->

Ver también el informe permanente [docs/semana8-resultados.md](docs/semana8-resultados.md) y los informes HTML/JSON y vídeos Cypress adjuntos a la ejecución de GitHub Actions.

## Casos Cypress E2E

1. Inicio, catálogo y lectura REST.
2. Filtros, búsqueda sin tildes y estado vacío.
3. Consulta GraphQL de ejercicios, repeticiones y calorías.
4. Agregar rutina, registrar sesión, persistir tras recarga y quitar del plan.
5. Vista móvil 375×812, menú y ausencia de desplazamiento horizontal.
6. Ruta 404 y regreso al inicio.
7. Fallo HTTP 500 simulado mediante MSW **solo en Vite desarrollo** y recuperación con Reintentar.

Cypress adjunta capturas y vídeo real de Chrome como artefactos del pipeline. Los errores HTTP artificiales no forman parte de los handlers públicos de la aplicación.

## Mejoras aplicadas a la retroalimentación del profesor Marcelo

- **Componentes aislados:** `EntrenamientoCard` y `EjercicioCard` reemplazan el marcado monolítico; se prueban por separado con RTL.
- **Cliente compartido:** `obtenerEntrenamientos` es una función exportada y estable, usada directamente por todas las páginas y hooks; se evitan wrappers idénticos.
- **Prueba de error y reintento de integración:** MSW devuelve HTTP 500 en un test RTL; la pantalla muestra un mensaje y vuelve a cargar sin recargar React.
- **react-router-dom:** se mantiene la versión 6 estable porque esta SPA utiliza `HashRouter`, `Link`, `NavLink` y `useParams` del paquete DOM, adecuado para GitHub Pages. La recomendación de importar desde `react-router` aplica a versiones y arquitecturas más recientes; migrar no es necesario para la actividad y añadiría riesgo de regresiones.
- **Separación de errores:** el handler REST público siempre entrega el catálogo; respuestas 500 se insertan solo desde `servidorPruebas.use(...)` en Jest o desde un helper disponible únicamente en desarrollo para Cypress.
- **Aislamiento de caché:** `limpiarCacheFitness()` borra mapas de caché, pendientes y versiones entre pruebas; también limpiamos `localStorage` al iniciar cada test.
- **Cobertura demostrable:** GitHub Actions adjunta HTML/JSON y escribe los porcentajes medidos en este README y un documento dedicado.

## Estructura

```text
src/fitness/data.js              Datos ficticios de rutinas y ejercicios
src/fitness/api.js               REST, GraphQL, errores y caché
src/fitness/useConsulta.js       Hook de estado y control de respuestas tardías
src/fitness/PlanContext.jsx      Persistencia y seguimiento del plan
src/fitness/components.jsx       Tarjetas, estados accesibles y layout
src/fitness/pages.jsx            Inicio, Catálogo, Detalle, Mi plan y 404
src/mocks/handlers.js            Endpoints simulados de MSW
tests/jest/                     Pruebas unitarias y de integración RTL/MSW
cypress/e2e/impulso-fit.cy.js    7 recorridos E2E reales
docs/semana8-resultados.md       Porcentajes de cobertura comprobados
.github/workflows/semana8-ci.yml Validación, evidencia y publicación en /semana8/
```

**Entrega:** la pauta solicita un repositorio llamado `fitness-nombre-apellido-siglaCurso`. Esta rama utiliza el repositorio histórico `fronted_ll` para conservar las entregas de semanas previas; el formato del nombre queda como única diferencia administrativa, sin impacto técnico.
