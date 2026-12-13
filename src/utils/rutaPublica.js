/** En Vite y Pages el API simulado vive junto al index de la semana actual. */
export function rutaPublica(recurso){
  const base=typeof window==='undefined'?'http://localhost:5173/semana8/':window.location.href.split('#')[0];
  return new URL(recurso,base).toString();
}
