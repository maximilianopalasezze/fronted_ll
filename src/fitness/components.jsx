import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Activity, ArrowRight, Check, ChevronRight, Clock3, Dumbbell, Flame, HeartPulse, Menu, RotateCw, Target, X } from 'lucide-react';
import { usePlan } from './PlanContext.jsx';

export const categorias=['Todos','Fuerza','Cardio','Movilidad','HIIT'];
export const normalizar=texto=>String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function Layout(){
  const [menu,mostrarMenu]=useState(false);
  const {plan}=usePlan();
  return <div className="min-h-screen flex flex-col bg-[#0b101b] text-[#f4f7fa]">
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#0b101b]/95 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-5 md:px-8 h-[78px] flex items-center justify-between gap-3">
        <Link to="/" onClick={()=>mostrarMenu(false)} className="inline-flex items-center gap-3" aria-label="Impulso Fit, inicio">
          <span className="w-11 h-11 rounded-2xl bg-[#c4fa62] text-[#101a0c] grid place-items-center"><Activity size={25} strokeWidth={2.7}/></span>
          <span className="leading-none"><strong className="text-lg font-extrabold tracking-tight">IMPULSO <span className="text-[#c4fa62]">FIT</span></strong><small className="block mt-1.5 text-[10px] tracking-[.18em] text-slate-400 uppercase">Entrena a tu ritmo</small></span>
        </Link>
        <nav className="hidden md:flex items-center gap-2" aria-label="Navegación principal">
          <NavLink to="/" end className={({isActive})=>'nav-link '+(isActive?'nav-active':'')}>Inicio</NavLink>
          <NavLink to="/entrenamientos" className={({isActive})=>'nav-link '+(isActive?'nav-active':'')}>Entrenamientos</NavLink>
          <NavLink to="/mi-plan" className={({isActive})=>'nav-link '+(isActive?'nav-active':'')}>Mi plan <span className="ml-1 px-2 py-1 rounded-full bg-white/10">{plan.length}</span></NavLink>
          <Link to="/entrenamientos" className="bg-[#c4fa62] text-[#14200d] font-bold rounded-full px-5 py-2.5 ml-2 hover:bg-[#d6ff93]">Empezar <ArrowRight size={16} className="inline ml-1"/></Link>
        </nav>
        <button type="button" aria-label={menu?'Cerrar menú':'Abrir menú'} aria-expanded={menu} onClick={()=>mostrarMenu(v=>!v)} className="md:hidden border border-white/20 rounded-xl p-2.5">{menu?<X/>:<Menu/>}</button>
      </div>
      {menu&&<nav aria-label="Menú móvil" className="md:hidden border-t border-white/10 flex flex-col gap-1 p-4 bg-[#111827]">
        {[['/','Inicio'],['/entrenamientos','Entrenamientos'],['/mi-plan','Mi plan']].map(([ruta,texto])=><NavLink key={ruta} to={ruta} onClick={()=>mostrarMenu(false)} className="nav-link">{texto}</NavLink>)}
      </nav>}
    </header>
    <main className="flex-1"><Outlet/></main>
    <footer className="mt-20 border-t border-white/10 bg-[#0a111b]"><div className="max-w-7xl mx-auto px-5 md:px-8 py-10 flex flex-col sm:flex-row justify-between gap-3"><p className="text-sm font-bold">IMPULSO <span className="text-[#c4fa62]">FIT</span><span className="ml-4 text-slate-500 font-normal">Tu progreso comienza hoy.</span></p><p className="text-xs text-slate-500">© 2026 Impulso Fit · Entrenamientos de demostración</p></div></footer>
  </div>;
}
export function Estado({cargando,actualizando,error,reintentar,datos,etiqueta='entrenamientos'}){
  return <div aria-live="polite">
    {cargando&&!datos&&<div role="status" aria-busy="true" aria-label={'Cargando '+etiqueta} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{[1,2,3].map(i=><div key={i} className="animate-pulse bg-white/5 h-56 rounded-3xl border border-white/10"/>)}</div>}
    {actualizando&&datos&&<p role="status" className="text-[#c4fa62] text-sm mb-5 flex gap-2 items-center"><RotateCw size={16} className="animate-spin"/>Actualizando {etiqueta} sin ocultar datos...</p>}
    {error&&<div role="alert" className="rounded-2xl bg-rose-500/10 border border-rose-400/40 p-6 max-w-2xl"><strong className="text-rose-200">No pudimos cargar {etiqueta}</strong><p className="text-slate-300 mt-2 text-sm">{error.message}</p><button type="button" onClick={reintentar} className="mt-4 px-5 py-2.5 rounded-lg bg-[#c4fa62] text-[#152012] font-bold">Reintentar</button></div>}
  </div>;
}
const tonos={esmeralda:'from-emerald-900/80 to-[#1e4733]',azul:'from-[#123e64] to-[#194778]',violeta:'from-violet-950/80 to-[#4a3276]',arena:'from-[#57422f] to-[#78604e]',coral:'from-[#71332f] to-[#9c4d3d]',cyan:'from-[#153a52] to-[#15546a]'};
export function EntrenamientoCard({entrenamiento}){
  const e=entrenamiento;
  return <Link to={'/entrenamientos/'+e.id} className="group block rounded-3xl border border-white/10 bg-[#151e2c] hover:border-[#c4fa62]/60 hover:-translate-y-1 transition overflow-hidden focus-visible:outline-2 focus-visible:outline-[#c4fa62]">
    <div className={'bg-gradient-to-br '+(tonos[e.color]||tonos.azul)+' relative h-44 p-6 flex items-end'}>
      <span aria-hidden="true" className="absolute right-6 top-5 text-7xl opacity-80 group-hover:scale-110 transition-transform">{e.emoji}</span>
      <span className="text-xs uppercase tracking-widest bg-white/15 border border-white/15 rounded-full px-3 py-2">{e.categoria}</span>
    </div>
    <div className="p-6"><div className="flex justify-between gap-3"><h3 className="font-extrabold text-xl">{e.titulo}</h3><ChevronRight className="text-[#c4fa62] shrink-0"/></div>
      <p className="text-slate-400 text-sm mt-3 min-h-[42px]">{e.descripcion}</p>
      <div className="flex flex-wrap gap-4 border-t border-white/10 mt-5 pt-4 text-xs text-slate-300"><span className="inline-flex gap-1.5 items-center"><Clock3 size={14} className="text-[#c4fa62]"/>{e.duracion} min</span><span className="inline-flex gap-1.5 items-center"><Target size={14} className="text-[#c4fa62]"/>{e.nivel}</span></div>
    </div>
  </Link>;
}
export function EjercicioCard({ejercicio,indice}){
  return <li className="flex gap-4 items-start p-5 rounded-2xl bg-[#172235] border border-white/10">
    <span className="w-10 h-10 shrink-0 rounded-xl bg-[#c4fa62]/15 text-[#c4fa62] grid place-items-center font-extrabold">{indice+1}</span>
    <div className="flex-1"><h3 className="font-bold">{ejercicio.nombre}</h3><p className="text-slate-300 text-sm mt-2">{ejercicio.repeticiones}</p><p className="text-xs text-slate-500 mt-1">Descanso: {ejercicio.descanso}</p></div><Check className="text-[#c4fa62]/65" size={18}/>
  </li>;
}
export function Metricas({lista,plan}){
  const sesiones=plan.reduce((acc,x)=>acc+x.sesiones,0);
  const minutos=plan.reduce((acc,x)=>acc+x.sesiones*(lista.find(e=>e.id===x.id)?.duracion||0),0);
  return <div className="grid grid-cols-3 gap-3 sm:gap-5">{[
    {titulo:'Rutinas en tu plan',valor:plan.length,Icono:Dumbbell},
    {titulo:'Sesiones completadas',valor:sesiones,Icono:Check},
    {titulo:'Minutos entrenados',valor:minutos,Icono:Flame}
  ].map(({titulo,valor,Icono})=><div key={titulo} className="rounded-2xl border border-white/10 bg-[#152132] p-4 sm:p-6"><Icono className="text-[#c4fa62] mb-4" size={22}/><p className="font-black text-3xl sm:text-4xl">{valor}</p><p className="text-slate-400 text-xs sm:text-sm mt-2">{titulo}</p></div>)}</div>;
}
export function Cabecera({eyebrow,titulo,descripcion}){
  return <div className="mb-9"><p className="uppercase tracking-[.2em] text-[#c4fa62] font-extrabold text-xs">{eyebrow}</p><h1 className="mt-3 text-4xl md:text-5xl font-black tracking-tight">{titulo}</h1><p className="mt-4 text-slate-400 leading-7 max-w-2xl">{descripcion}</p></div>;
}
export function Destacado(){
  return <div aria-hidden="true" className="relative rounded-[32px] overflow-hidden border border-[#c4fa62]/20 bg-gradient-to-tr from-[#1d3b2c] via-[#192d33] to-[#263954] min-h-[360px] p-7 flex flex-col justify-between shadow-2xl">
    <div className="absolute -right-12 -top-12 h-52 w-52 bg-[#c4fa62]/10 blur-3xl rounded-full"/>
    <div className="flex justify-between items-center text-[#c4fa62]"><HeartPulse size={34}/><span className="rounded-full border border-[#c4fa62]/30 px-4 py-2 text-xs font-bold">TU MEJOR VERSIÓN</span></div>
    <div className="flex justify-center items-center"><span className="text-[150px] leading-none drop-shadow-2xl">🏋️</span></div>
    <div className="rounded-2xl bg-black/20 border border-white/10 p-4 flex items-center justify-between gap-3"><div><p className="text-xs text-slate-400">Entrena con propósito</p><p className="font-black mt-1">Constancia antes que perfección.</p></div><Activity className="text-[#c4fa62]" size={27}/></div>
  </div>;
}
