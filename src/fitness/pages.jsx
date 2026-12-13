import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, Dumbbell, Flame, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { obtenerEntrenamientos, obtenerDetalle } from './api.js';
import { useConsulta } from './useConsulta.js';
import { usePlan } from './PlanContext.jsx';
import { Cabecera, Destacado, EjercicioCard, EntrenamientoCard, Estado, Metricas, categorias, normalizar } from './components.jsx';

export function Inicio(){
  const {datos,cargando,error,actualizando,refrescar}=useConsulta('lista',obtenerEntrenamientos);
  const {plan}=usePlan();
  const lista=datos||[];
  return <>
    <section className="bg-gradient-to-br from-[#0d2028] via-[#101e2c] to-[#0b101b] border-b border-white/10"><div className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20 grid lg:grid-cols-2 gap-12 items-center">
      <div><span className="inline-flex rounded-full border border-[#c4fa62]/30 bg-[#c4fa62]/10 text-[#c4fa62] text-xs font-bold px-4 py-2 tracking-widest">TU ESPACIO DE ENTRENAMIENTO</span>
        <h1 className="font-black text-5xl md:text-6xl xl:text-7xl tracking-tight leading-[1.08] mt-7">Tu progreso <span className="text-[#c4fa62]">empieza hoy.</span></h1>
        <p className="text-slate-300 mt-7 text-lg leading-8 max-w-lg">Descubre entrenamientos de fuerza, cardio y movilidad. Organiza tus rutinas y registra cada sesión a tu ritmo.</p>
        <div className="flex flex-wrap gap-3 mt-9"><Link to="/entrenamientos" className="inline-flex gap-2 items-center rounded-full px-7 py-3.5 font-extrabold bg-[#c4fa62] text-[#10190b] hover:bg-[#d6ff93]">Explorar entrenamientos <ArrowRight size={19}/></Link><Link to="/mi-plan" className="rounded-full border border-white/30 px-7 py-3.5 font-bold hover:bg-white/10">Ver mi plan</Link></div>
        <div className="flex flex-wrap gap-8 border-t border-white/10 mt-11 pt-7 text-sm text-slate-400"><span><strong className="text-3xl font-black text-white block">6</strong>Entrenamientos</span><span><strong className="text-3xl font-black text-white block">4</strong>Categorías</span><span><strong className="text-3xl font-black text-white block">{plan.reduce((n,x)=>n+x.sesiones,0)}</strong>Sesiones registradas</span></div>
      </div><Destacado/>
    </div></section>
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-16">
      <div className="flex flex-wrap justify-between gap-4 items-end mb-8"><div><p className="text-[#c4fa62] uppercase text-xs font-bold tracking-widest">EXPLORA Y COMIENZA</p><h2 className="text-3xl sm:text-4xl font-black mt-2">Rutinas destacadas</h2></div><Link to="/entrenamientos" className="text-[#c4fa62] font-bold flex gap-2 items-center">Ver todas <ArrowRight size={17}/></Link></div>
      <Estado cargando={cargando} actualizando={actualizando} error={error} reintentar={refrescar} datos={!!datos}/>
      {lista.length>0&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-7">{lista.slice(0,3).map(e=><EntrenamientoCard key={e.id} entrenamiento={e}/>)}</div>}
    </section>
  </>;
}
export function Catalogo(){
  const {datos,cargando,error,actualizando,refrescar}=useConsulta('lista',obtenerEntrenamientos);
  const [busqueda,setBusqueda]=useState(''),[categoria,setCategoria]=useState('Todos');
  const filtrados=useMemo(()=>(datos||[]).filter(e=>(categoria==='Todos'||e.categoria===categoria)&&normalizar(e.titulo+' '+e.descripcion+' '+e.nivel).includes(normalizar(busqueda))),[datos,categoria,busqueda]);
  return <section className="max-w-7xl mx-auto px-5 md:px-8 py-14">
    <Cabecera eyebrow="ENCUENTRA TU RITMO" titulo="Explora entrenamientos" descripcion="Elige una rutina según tus objetivos, tiempo disponible o nivel de experiencia."/>
    <div className="p-4 rounded-2xl border border-white/10 bg-[#151e2c] grid md:grid-cols-[1fr_220px_auto] gap-3 mb-8">
      <label className="border border-white/10 rounded-xl bg-[#0c1422] flex gap-3 items-center px-4"><Search size={18} className="text-[#c4fa62]"/><span className="sr-only">Buscar entrenamientos</span><input type="search" value={busqueda} onChange={e=>setBusqueda(e.target.value)} placeholder="Busca por nombre o nivel..." className="h-12 bg-transparent w-full min-w-0 outline-none text-sm text-white"/></label>
      <label htmlFor="categoria" className="sr-only">Filtrar por categoría</label><select id="categoria" value={categoria} onChange={e=>setCategoria(e.target.value)} className="rounded-xl h-12 border border-white/10 bg-[#0c1422] px-4 text-sm">{categorias.map(c=><option key={c} value={c}>{c==='Todos'?'Todas las categorías':c}</option>)}</select>
      <button onClick={refrescar} className="h-12 px-4 rounded-xl border border-[#c4fa62]/30 text-[#c4fa62] font-bold inline-flex gap-2 items-center justify-center"><RefreshCw size={16}/>Actualizar</button>
    </div>
    <p role="status" className="text-slate-400 mb-6 text-sm">{cargando&&!datos?'Cargando entrenamientos…':filtrados.length+' entrenamientos encontrados'}</p>
    <Estado cargando={cargando} actualizando={actualizando} error={error} reintentar={refrescar} datos={!!datos}/>
    {filtrados.length>0&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{filtrados.map(e=><EntrenamientoCard key={e.id} entrenamiento={e}/>)}</div>}
    {!cargando&&!error&&!filtrados.length&&<div className="rounded-2xl bg-[#172235] border border-white/10 p-10 text-center"><h2 className="text-xl font-bold">No encontramos entrenamientos</h2><p className="text-slate-400 mt-2">Prueba otra búsqueda o categoría.</p></div>}
  </section>;
}
export function Detalle(){
  const {id}=useParams();
  const consultar=useCallback(op=>obtenerDetalle(id,op),[id]);
  const lista=useConsulta('lista',obtenerEntrenamientos),detalle=useConsulta('detalle:'+id,consultar);
  const {plan,agregar}=usePlan();
  const entrenamiento=lista.datos?.find(e=>e.id===id);
  const existe=Array.isArray(lista.datos);
  const guardado=plan.some(e=>e.id===id);
  const refrescar=()=>{lista.refrescar();detalle.refrescar();};
  const esperando=(lista.cargando&&!lista.datos)||(detalle.cargando&&!detalle.datos);
  return <section className="max-w-6xl mx-auto px-5 md:px-8 py-12">
    <Link to="/entrenamientos" className="inline-flex items-center gap-2 text-[#c4fa62] text-sm font-bold"><ArrowLeft size={18}/>Volver al catálogo</Link>
    {existe&&!entrenamiento&&!esperando?<div className="mt-10"><h1 className="text-3xl font-bold">Entrenamiento no encontrado</h1><Link className="text-[#c4fa62] mt-5 block underline" to="/entrenamientos">Ver entrenamientos</Link></div>:<>
      <div className="mt-9 grid lg:grid-cols-[1fr_auto] items-start gap-6"><div><p className="text-xs uppercase font-extrabold tracking-widest text-[#c4fa62]">GUÍA DE ENTRENAMIENTO</p><h1 className="text-4xl md:text-5xl font-black mt-3">{entrenamiento?.emoji} {entrenamiento?.titulo||'Preparando tu rutina'}</h1><p className="text-slate-400 text-base leading-8 mt-4 max-w-2xl">{entrenamiento?.descripcion||'Estamos cargando los ejercicios.'}</p></div>
      <button onClick={refrescar} className="rounded-xl border border-[#c4fa62]/40 text-[#c4fa62] py-3 px-5 font-bold flex gap-2 items-center"><RefreshCw size={18}/>Actualizar información</button></div>
      {entrenamiento&&<div className="mt-7 flex flex-wrap gap-3 text-sm">{[entrenamiento.categoria,entrenamiento.nivel,entrenamiento.duracion+' minutos'].map(x=><span key={x} className="px-4 py-2 rounded-full border border-white/15 bg-white/5">{x}</span>)}</div>}
      <div className="mt-10"><Estado cargando={esperando} actualizando={lista.actualizando||detalle.actualizando} error={detalle.error||lista.error} reintentar={refrescar} datos={!!detalle.datos} etiqueta="los detalles de entrenamiento"/></div>
      {detalle.datos&&<div className="grid lg:grid-cols-[1fr_290px] gap-8 mt-9">
        <div><h2 className="font-black text-2xl mb-5 inline-flex gap-3 items-center"><BookOpen className="text-[#c4fa62]"/>Ejercicios de la rutina</h2><ol className="space-y-3">{detalle.datos.ejercicios.map((e,i)=><EjercicioCard ejercicio={e} indice={i} key={e.id}/>)}</ol></div>
        <aside className="rounded-3xl bg-[#182536] border border-white/10 p-7 h-fit">
          <Flame className="text-[#c4fa62]" size={31}/><p className="text-slate-400 text-sm mt-5">Calorías estimadas</p><p className="font-black text-5xl mt-2">{detalle.datos.calorias} <span className="text-lg font-normal text-slate-400">kcal</span></p>
          <p className="text-slate-400 text-sm mt-5">Calculadas como referencia educativa. El gasto real varía según cada persona.</p>
          <button disabled={guardado} onClick={()=>agregar(id)} className="mt-8 w-full rounded-full bg-[#c4fa62] text-[#12200d] font-extrabold px-4 py-3.5 disabled:bg-[#3a4b35] disabled:text-[#d2e7c1] flex items-center justify-center gap-2">{guardado?<><CheckCircle2 size={19}/>Ya está en mi plan</>:<><Plus size={19}/>Agregar a mi plan</>}</button>
          <Link to="/mi-plan" className="block text-center text-[#c4fa62] text-sm font-bold mt-5">Ver mi plan</Link>
        </aside>
      </div>}
    </>}
  </section>;
}
export function MiPlan(){
  const {plan,completar,quitar}=usePlan();
  const {datos,cargando,error,actualizando,refrescar}=useConsulta('lista',obtenerEntrenamientos);
  const lista=datos||[];
  return <section className="max-w-7xl mx-auto px-5 md:px-8 py-14">
    <Cabecera eyebrow="CONSTANCIA Y PROGRESO" titulo="Mi plan de entrenamiento" descripcion="Organiza tus sesiones, registra cuando entrenes y sigue tus avances. Tu progreso queda guardado en este navegador."/>
    <Estado cargando={cargando} actualizando={actualizando} error={error} reintentar={refrescar} datos={!!datos}/>
    {datos&&<><Metricas lista={lista} plan={plan}/>
      {plan.length===0?<div className="mt-9 p-10 rounded-3xl bg-[#152132] border border-white/10 text-center"><Dumbbell size={35} className="text-[#c4fa62] mx-auto"/><h2 className="text-2xl font-black mt-5">Tu plan está vacío</h2><p className="text-slate-400 mt-3">Explora el catálogo para agregar tu primera rutina.</p><Link to="/entrenamientos" className="inline-flex mt-6 px-6 py-3 rounded-full bg-[#c4fa62] text-[#11200a] font-black">Explorar entrenamientos</Link></div>:
      <div className="space-y-4 mt-9"><h2 className="text-2xl font-black">Tus rutinas</h2>{plan.map(item=>{
        const e=lista.find(x=>x.id===item.id);
        if(!e)return null;
        return <article key={item.id} className="p-6 rounded-2xl border border-white/10 bg-[#152132] flex flex-col md:flex-row gap-5 md:items-center justify-between"><div><Link to={'/entrenamientos/'+e.id} className="font-extrabold text-xl hover:text-[#c4fa62]">{e.emoji} {e.titulo}</Link><p className="mt-2 text-slate-400 text-sm">{e.duracion} min · {e.categoria} · {item.sesiones} sesiones completadas</p>{item.ultima&&<p className="text-[#c4fa62] text-xs mt-2">Última sesión: {item.ultima}</p>}</div><div className="flex flex-wrap gap-3"><button onClick={()=>completar(e.id)} className="px-5 py-3 rounded-xl bg-[#c4fa62] text-[#13200d] font-extrabold flex items-center gap-2"><CheckCircle2 size={18}/>Marcar completado</button><button aria-label={'Quitar '+e.titulo} onClick={()=>quitar(e.id)} className="px-4 py-3 rounded-xl border border-rose-300/30 text-rose-200 flex items-center gap-2"><Trash2 size={17}/>Quitar</button></div></article>;
      })}</div>}
    </>}
  </section>;
}
export function NoEncontrado(){
  return <section className="max-w-2xl mx-auto px-6 py-32 text-center"><p className="text-[#c4fa62] text-7xl font-black">404</p><h1 className="text-3xl font-black mt-6">Página no encontrada</h1><p className="text-slate-400 mt-4">La ruta que buscas no está disponible.</p><Link to="/" className="inline-flex gap-2 items-center mt-8 bg-[#c4fa62] text-[#10200d] font-bold px-6 py-3 rounded-full"><ArrowLeft size={18}/>Volver al inicio</Link></section>;
}
