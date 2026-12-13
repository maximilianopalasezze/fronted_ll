import { rutaPublica } from '../utils/rutaPublica.js';
export class ErrorFitness extends Error {
  constructor(mensaje, estado=0){super(mensaje);this.name='ErrorFitness';this.estado=estado;}
}
export const CONSULTA_DETALLE=`query ObtenerDetalleEntrenamiento($id: ID!) {
  entrenamiento(id: $id) {
    entrenamientoId calorias
    ejercicios { id nombre repeticiones descanso }
  }
}`;
const cache=new Map(),pendientes=new Map(),versiones=new Map();
const vida=5*60*1000;
/** Se llama entre pruebas para evitar contaminación por estado de módulo. */
export function limpiarCacheFitness(){cache.clear();pendientes.clear();versiones.clear();}
function cachear(clave,consultar,forzar=false){
  if(forzar){cache.delete(clave);pendientes.delete(clave);versiones.set(clave,(versiones.get(clave)||0)+1);}
  const previo=cache.get(clave);
  if(previo && Date.now()-previo.fecha<vida)return Promise.resolve(previo.datos);
  if(pendientes.has(clave))return pendientes.get(clave);
  const version=versiones.get(clave)||0;
  const promesa=Promise.resolve().then(consultar).then(datos=>{
    if((versiones.get(clave)||0)===version)cache.set(clave,{fecha:Date.now(),datos});
    return datos;
  }).finally(()=>{if(pendientes.get(clave)===promesa)pendientes.delete(clave);});
  pendientes.set(clave,promesa);return promesa;
}
async function solicitar(url,opciones={}){
  const controlador=new AbortController(),timeout=setTimeout(()=>controlador.abort(),10000);
  try{
    const respuesta=await fetch(url,{...opciones,signal:controlador.signal});
    if(!respuesta.ok)throw new ErrorFitness('No pudimos consultar los entrenamientos. Inténtalo otra vez.',respuesta.status);
    try{return await respuesta.json();}catch{throw new ErrorFitness('El servicio devolvió una respuesta no válida.');}
  }catch(error){
    if(error instanceof ErrorFitness)throw error;
    throw new ErrorFitness(controlador.signal.aborted?'La consulta tardó demasiado. Vuelve a intentarlo.':'No pudimos conectar con el servicio.');
  }finally{clearTimeout(timeout);}
}
export function obtenerEntrenamientos({forzar=false}={}){
  return cachear('entrenamientos',async()=>{
    const datos=await solicitar(rutaPublica('api/entrenamientos'));
    if(!Array.isArray(datos)||!datos.every(x=>x?.id && x?.titulo && Number.isFinite(x.duracion) && x?.categoria))
      throw new ErrorFitness('La lista de entrenamientos contiene datos incorrectos.');
    return datos;
  },forzar);
}
export function obtenerDetalle(id,{forzar=false}={}){
  if(!id)return Promise.reject(new ErrorFitness('Selecciona un entrenamiento válido.'));
  return cachear('detalle:'+id,async()=>{
    const respuesta=await solicitar(rutaPublica('graphql'),{
      method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({operationName:'ObtenerDetalleEntrenamiento',query:CONSULTA_DETALLE,variables:{id}})
    });
    if(respuesta.errors?.length)throw new ErrorFitness(respuesta.errors.map(x=>x.message).join(' '));
    const detalle=respuesta.data?.entrenamiento;
    if(!detalle||detalle.entrenamientoId!==id||!Number.isFinite(detalle.calorias)||!Array.isArray(detalle.ejercicios)||!detalle.ejercicios.every(x=>x.id&&x.nombre&&x.repeticiones))
      throw new ErrorFitness('No pudimos validar los ejercicios de este entrenamiento.');
    return detalle;
  },forzar);
}
