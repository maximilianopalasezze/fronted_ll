/** Genera URLs absolutas de recursos para Vite, GitHub Pages y Jest. */
export function rutaPublica(recurso) {
  const pagina = typeof window === 'undefined'
    ? 'http://localhost:5173/semana6/'
    : window.location.href.split('#')[0];
  return new URL(recurso, pagina).toString();
}
