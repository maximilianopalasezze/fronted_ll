import React from 'react';
import { render, screen, renderHook, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PlanProvider, leerPlan, usePlan } from '../../src/fitness/PlanContext.jsx';
import { reductor, inicial } from '../../src/fitness/useConsulta.js';
import { EntrenamientoCard, EjercicioCard, Estado, Metricas, normalizar } from '../../src/fitness/components.jsx';
import { MemoryRouter } from 'react-router-dom';
import { entrenamientos, detalleEntrenamiento } from '../../src/fitness/data.js';

function wrapper({children}){return <PlanProvider>{children}</PlanProvider>;}
describe('Registro local de un plan y estado de consulta',()=>{
  test('plan empieza vacío y registra, completa y quita sesiones',()=>{
    const {result}=renderHook(()=>usePlan(),{wrapper});
    expect(result.current.plan).toEqual([]);
    act(()=>result.current.agregar('fuerza-total'));
    expect(result.current.plan).toEqual([{id:'fuerza-total',sesiones:0,ultima:null}]);
    act(()=>result.current.agregar('fuerza-total'));
    expect(result.current.plan).toHaveLength(1);
    act(()=>result.current.completar('fuerza-total'));
    expect(result.current.plan[0].sesiones).toBe(1);
    expect(result.current.plan[0].ultima).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(leerPlan()).toEqual(result.current.plan);
    act(()=>result.current.quitar('fuerza-total'));
    expect(result.current.plan).toEqual([]);
  });
  test('conserva un plan guardado y descarta almacenamiento malformado',()=>{
    localStorage.setItem('impulso-fitness-plan-v1',JSON.stringify([{id:'movilidad',sesiones:2,ultima:'2026-12-01'},{id:3,sesiones:-1}]));
    expect(leerPlan()).toEqual([{id:'movilidad',sesiones:2,ultima:'2026-12-01'}]);
    localStorage.setItem('impulso-fitness-plan-v1','{texto roto');
    expect(leerPlan()).toEqual([]);
    localStorage.setItem('impulso-fitness-plan-v1','{}');
    expect(leerPlan()).toEqual([]);
  });
  test('usePlan fuera de provider explica el error',()=>{
    const spy=jest.spyOn(console,'error').mockImplementation(()=>{});
    expect(()=>renderHook(()=>usePlan())).toThrow(/requiere PlanProvider/);
    spy.mockRestore();
  });
  test('reductor conserva datos mientras refresca y descarta otra clave',()=>{
    const datos=[{id:'fuerza-total'}];
    const estado={...inicial,clave:'lista',datos,cargando:false};
    const update=reductor(estado,{tipo:'inicio',clave:'lista'});
    expect(update).toMatchObject({datos,actualizando:true,cargando:false});
    expect(reductor(update,{tipo:'exito',clave:'vieja',datos:[]})).toBe(update);
    expect(reductor(update,{tipo:'error',clave:'vieja',error:new Error('algo')})).toBe(update);
    expect(reductor(update,{tipo:'exito',clave:'lista',datos:[{id:'cardio'}]}).datos).toEqual([{id:'cardio'}]);
    const fallo=reductor(estado,{tipo:'error',clave:'lista',error:new Error('500')});
    expect(fallo.error.message).toBe('500');
    const nueva=reductor(estado,{tipo:'inicio',clave:'detalle:x'});
    expect(nueva.datos).toBeNull();
    expect(reductor(estado,{tipo:'invalida'})).toBe(estado);
  });
});
describe('Componentes aislados',()=>{
  test('Card de entrenamiento expone título, categoría, duración y enlace',()=>{
    render(<MemoryRouter><EntrenamientoCard entrenamiento={entrenamientos[0]}/></MemoryRouter>);
    expect(screen.getByRole('link',{name:/Fuerza total/i})).toHaveAttribute('href','/entrenamientos/fuerza-total');
    expect(screen.getByText('55 min')).toBeInTheDocument();
    expect(screen.getByText('Fuerza')).toBeInTheDocument();
  });
  test('Card de ejercicio muestra repeticiones y descanso',()=>{
    render(<EjercicioCard ejercicio={detalleEntrenamiento('fuerza-total').ejercicios[0]} indice={0}/>);
    expect(screen.getByText('Sentadilla con mancuerna')).toBeInTheDocument();
    expect(screen.getByText('3 × 12')).toBeInTheDocument();
    expect(screen.getByText(/60 segundos/)).toBeInTheDocument();
  });
  test('Estado carga, actualización y error y reintento accesible',async()=>{
    const usuario=userEvent.setup(),reintentar=jest.fn();
    const {rerender}=render(<Estado cargando datos={false} reintentar={reintentar}/>);
    expect(screen.getByLabelText('Cargando entrenamientos')).toHaveAttribute('aria-busy','true');
    rerender(<Estado actualizando datos reintentar={reintentar}/>);
    expect(screen.getByText(/Actualizando entrenamientos/)).toBeInTheDocument();
    rerender(<Estado error={new Error('HTTP 500')} datos={false} reintentar={reintentar}/>);
    expect(screen.getByRole('alert')).toHaveTextContent('HTTP 500');
    await usuario.click(screen.getByRole('button',{name:'Reintentar'}));
    expect(reintentar).toHaveBeenCalledTimes(1);
  });
  test('Métricas suma sesiones y minutos y normaliza tildes',()=>{
    render(<Metricas lista={entrenamientos} plan={[{id:'fuerza-total',sesiones:2},{id:'movilidad',sesiones:1}]}/>);
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('130')).toBeInTheDocument();
    expect(normalizar('MOVILIDÁD')).toBe('movilidad');
  });
});
