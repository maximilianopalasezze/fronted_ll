# Lecturas para Todos

Biblioteca de solo consulta · Evaluación Final Transversal de Desarrollo Frontend II (PFY2202) · Semana 9  
**Maximiliano Emanuel Palasezze**

[Abrir la biblioteca](https://maximilianopalasezze.github.io/fronted_ll/semana9/) · [Código de la semana 9](https://github.com/maximilianopalasezze/fronted_ll/tree/semana-9) · [Ejecuciones y cobertura](https://github.com/maximilianopalasezze/fronted_ll/actions?query=branch%3Asemana-9)

La aplicación abre directamente el catálogo. El personal puede consultar las copias de cada libro y seguir sus préstamos hasta la ficha de cada usuario. La colección, las personas y las fechas son datos de demostración. No se solicitan credenciales ni se permiten modificaciones.

## Instalación

Se necesita Node.js 22.12 o superior, npm y acceso a internet para la primera instalación. En una terminal con Git se puede descargar exclusivamente esta entrega.

```bash
git clone --branch semana-9 --single-branch https://github.com/maximilianopalasezze/fronted_ll.git
cd fronted_ll
npm ci
npm run dev
```

Si se usa el ZIP, descomprimirlo, abrir la carpeta que contiene `package.json` y ejecutar solo los dos últimos comandos. Abrir la URL local que indica Vite. La app registra MSW antes de montar React. El servidor simulado funciona en el navegador sin claves ni instalaciones de backend.

## Recorrido de consulta

1. En **Catálogo** se puede buscar por título, autor o ISBN, con o sin tildes. El filtro por género muestra como máximo diez títulos de cada género. La búsqueda se aplica antes del límite. **Solo disponibles** oculta las obras sin copias libres.
2. La cabecera resume toda la colección. El encabezado de resultados indica cuántos libros coinciden con los filtros. Las vistas de lista y cuadrícula mantienen la misma selección.
3. Abrir **Cien años de soledad** para ver los usuarios con préstamos activos y las fechas de inicio y devolución prevista. **La casa de los espíritus** permite comprobar el caso de cero copias disponibles.
4. Seleccionar **Ana Torres** para ver su historial. **El principito** figura como devuelto. El historial conserva el movimiento y la copia vuelve a estar disponible.
5. En **Usuarios**, buscar `martin` para consultar una cuenta sin préstamos vigentes. Las fichas enlazan al libro correspondiente. El botón de actualización vuelve a consultar el recurso visible.

## Arquitectura

| Área | Implementación |
| --- | --- |
| Navegación | React 18 y `HashRouter` de `react-router` 7. Las rutas `#/`, `#/libros/:id`, `#/usuarios` y `#/usuarios/:id` admiten acceso directo desde un alojamiento estático. Una ruta o ficha inexistente devuelve una vista 404 con opción de regreso. |
| Estado | React Redux y Redux Toolkit. El slice de filtros conserva búsquedas y vista al navegar. RTK Query deduplica peticiones y conserva cada consulta cinco minutos tras la última suscripción. Al refrescar se mantiene el último resultado de la clave actual. |
| Interfaz | Tailwind CSS 4, componentes React, iconos Lucide, fuentes locales DM Sans y Lora. El logotipo y la ilustración son SVG. Las [portadas de las ediciones](docs/portadas.md) son imágenes locales identificadas por ISBN. Hay navegación por teclado, región de estado, alertas, reintento y adaptación móvil. |
| REST | `GET api/libros` entrega título, autor, ISBN, género, número de copias, disponibilidad y titulares de préstamos vigentes. |
| GraphQL | `POST graphql` ejecuta las operaciones `UsuariosConPrestamos` y `DetalleLibro` mediante un esquema de solo lectura. La variable `id` identifica cada libro. |
| Consistencia | MSW utiliza la misma colección de libros, usuarios y préstamos en el navegador y en Jest. Una devolución queda en el historial. Las copias disponibles se calculan restando los préstamos activos al total de ejemplares. |
| Errores | El cliente comprueba la estructura de cada respuesta, rechaza inventarios incoherentes y distingue los errores de red, espera de 10 segundos, HTTP, JSON y GraphQL. Los fallos simulados se inyectan únicamente en los tests. |

Las rutas HTTP son relativas al directorio del sitio. Para comprobarlas, abrir las herramientas del navegador, elegir **Red**, recargar y abrir una ficha. La petición GET contiene el catálogo. En el POST se pueden inspeccionar la consulta, las variables y el resultado. La respuesta de MSW procede de un service worker.

### Portadas y presentación

La interfaz utiliza la paleta de Librería Horizonte de la semana 4. El catálogo, las fichas y los historiales comparten el componente de portada. Las imágenes de [public/portadas](public/portadas) se cargan bajo demanda y se integran en el HTML autónomo al compilarlo. Una prueba comprueba que cada ISBN tenga un JPEG local. Se puede consultar la [procedencia de cada cubierta](docs/portadas.md).

## Estructura

| Ruta | Responsabilidad |
| --- | --- |
| [src/main.jsx](src/main.jsx) y [src/App.jsx](src/App.jsx) | Arranque de MSW, proveedor Redux, navegación y rutas. |
| [src/pages](src/pages) | Coordinación entre consultas, filtros, parámetros de ruta y vistas. |
| [src/components](src/components) | Presentación de fichas, portadas, préstamos, filtros y estados accesibles. |
| [src/store](src/store) | Configuración de Redux, cliente de servicios y validación de contratos. |
| [src/data](src/data) y [src/mocks](src/mocks) | Datos de ejemplo, relaciones, esquema GraphQL y handlers MSW. |
| [src/utils](src/utils) | Búsquedas, límite por género, totales, plurales y fechas sin desfase de zona horaria. |
| [tests](tests) y [cypress/e2e](cypress/e2e) | Pruebas unitarias, integradas y de navegador. |
| [scripts](scripts) | Ejecución E2E, informe de métricas y generación del HTML autónomo. |

## Comandos y verificación

| Comando | Resultado |
| --- | --- |
| `npm run lint` | ESLint sin advertencias permitidas. Comprueba dependencias de hooks, duplicidades y variables sin uso. |
| `npm test` | Jest, React Testing Library y MSW con informe en `coverage/jest/index.html`. |
| `npm run build` y luego `npm run preview` | Compilación de producción y servidor local. |
| `npm run test:e2e` | Compila y ejecuta Cypress sobre la versión de producción. Usa Electron integrado o el navegador indicado en `E2E_BROWSER`. |
| `npm run test:e2e:coverage` | Repite los recorridos sobre un build independiente instrumentado con Istanbul. Genera `coverage/e2e/index.html`. |
| `npm run check` | Ejecuta lint, Jest, producción y medición E2E. |
| `npm run build:html` | Crea el archivo autónomo para AVA en `artifacts/`. El sufijo Semana1 reproduce el nombre que indica el paso 1 de la guía de la EFT. |

Los comandos de Cypress inician y cierran su servidor y solicitan un puerto libre. No hace falta ejecutar Vite en otra consola. Si npm omitió la descarga del binario, ejecutar `npx cypress install` y `npx cypress verify`. El HTML autónomo se abre directamente en el navegador y utiliza el interceptor de MSW para archivos locales. Para inspeccionar el service worker, usar la aplicación servida con Vite o GitHub Pages.

### Estrategia de pruebas

- Jest prueba el modelo, las respuestas, las fechas y los casos límite. Cada prueba recibe un store nuevo. Al terminar se limpia la caché y se restauran los manejadores de MSW.
- React Testing Library recorre filtros, navegación, historial, arranque, HTTP 500, errores GraphQL y recuperación sin perder el resultado previo.
- Cypress recorre el catálogo, género y disponibilidad, búsqueda, historial, directorio, detalle directo, móvil, página 404 y recuperación del servicio. Usa nombres accesibles y condiciones observables.
- La cobertura se calcula sobre los archivos JavaScript y JSX de `src`, incluidos el arranque y los mocks. Jest exige al menos 90 % en líneas, funciones y sentencias, y 80 % en ramas. Cypress exige más del 50 % en cada métrica y falla si falta instrumentar un archivo. La proporción de casos aprobados y la cobertura de código se informan por separado.

[El flujo de GitHub Actions](.github/workflows/semana9-ci.yml) genera un resumen desde los reportes reales, guarda las capturas, los resultados, el HTML y el ZIP en `semana9-evidencias` y publica solo la carpeta `semana9` en GitHub Pages después de superar las verificaciones. La versión publicada es el mismo build que se probó sin instrumentación.
