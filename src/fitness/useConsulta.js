import { useCallback, useEffect, useReducer, useState } from 'react';
export const inicial={clave:null,datos:null,cargando:true,actualizando:false,error:null};
export function reductor(estado,accion){
  switch(accion.tipo){
    case 'inicio':return estado.clave===accion.clave
      ? {...estado,cargando:estado.datos===null,actualizando:estado.datos!==null,error:null}
      : {...inicial,clave:accion.clave};
    case 'exito':return estado.clave===accion.clave?{...estado,datos:accion.datos,cargando:false,actualizando:false,error:null}:estado;
    case 'error':return estado.clave===accion.clave?{...estado,cargando:false,actualizando:false,error:accion.error}:estado;
    default:return estado;
  }
}
/** Descarta resultados tardíos al cambiar de ruta; muestra datos durante el refresco. */
export function useConsulta(clave,consulta){
  const [estado,enviar]=useReducer(reductor,inicial);
  const [intento,reintentar]=useState(0);
  useEffect(()=>{
    let vigente=true;
    enviar({tipo:'inicio',clave});
    consulta({forzar:intento>0}).then(datos=>{if(vigente)enviar({tipo:'exito',clave,datos});})
    .catch(error=>{if(vigente)enviar({tipo:'error',clave,error});});
    return ()=>{vigente=false;};
  },[clave,consulta,intento]);
  const refrescar=useCallback(()=>reintentar(v=>v+1),[]);
  return {...(estado.clave===clave?estado:{...inicial,clave}),refrescar};
}
