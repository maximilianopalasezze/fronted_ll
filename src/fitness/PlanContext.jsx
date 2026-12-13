import { createContext, useContext, useMemo, useState } from 'react';
const STORAGE='impulso-fitness-plan-v1';
const Context=createContext(null);
export function leerPlan(){
  try{
    const valor=JSON.parse(localStorage.getItem(STORAGE)||'[]');
    return Array.isArray(valor)?valor.filter(x=>typeof x.id==='string'&&Number.isInteger(x.sesiones)&&x.sesiones>=0):[];
  }catch{return [];}
}
export function PlanProvider({children}){
  const [plan,setPlan]=useState(leerPlan);
  const cambiar=accion=>setPlan(anterior=>{
    const nuevo=accion(anterior);
    try{localStorage.setItem(STORAGE,JSON.stringify(nuevo));}catch{/* almacenamiento no disponible */}
    return nuevo;
  });
  const agregar=id=>cambiar(a=>a.some(x=>x.id===id)?a:[...a,{id,sesiones:0,ultima:null}]);
  const quitar=id=>cambiar(a=>a.filter(x=>x.id!==id));
  const completar=id=>cambiar(a=>a.map(x=>x.id===id?{...x,sesiones:x.sesiones+1,ultima:new Date().toISOString().slice(0,10)}:x));
  const valor=useMemo(()=>({plan,agregar,quitar,completar}),[plan]);
  return <Context.Provider value={valor}>{children}</Context.Provider>;
}
export function usePlan(){
  const plan=useContext(Context);
  if(!plan)throw new Error('usePlan requiere PlanProvider');
  return plan;
}
