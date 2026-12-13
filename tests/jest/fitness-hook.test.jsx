import { act, renderHook, waitFor } from '@testing-library/react';
import { useConsulta } from '../../src/fitness/useConsulta.js';

describe('Hook de consultas y protección de peticiones atrasadas',()=>{
  test('carga, conserva datos durante actualización y actualiza',async()=>{
    let completar;
    const fn=jest.fn().mockResolvedValueOnce(['uno']).mockImplementationOnce(()=>new Promise(r=>{completar=r;}));
    const {result}=renderHook(()=>useConsulta('lista',fn));
    await waitFor(()=>expect(result.current.datos).toEqual(['uno']));
    act(()=>result.current.refrescar());
    expect(result.current.actualizando).toBe(true);
    expect(result.current.datos).toEqual(['uno']);
    await act(async()=>completar(['dos']));
    await waitFor(()=>expect(result.current.datos).toEqual(['dos']));
    expect(fn).toHaveBeenNthCalledWith(2,{forzar:true});
  });
  test('falla y recupera con retry',async()=>{
    const fn=jest.fn().mockRejectedValueOnce(new Error('500')).mockResolvedValueOnce(['ok']);
    const {result}=renderHook(()=>useConsulta('lista',fn));
    await waitFor(()=>expect(result.current.error?.message).toBe('500'));
    act(()=>result.current.refrescar());
    await waitFor(()=>expect(result.current.datos).toEqual(['ok']));
    expect(result.current.error).toBeNull();
  });
  test('respuesta antigua queda descartada al cambiar de clave',async()=>{
    let completar;
    const vieja=jest.fn(()=>new Promise(r=>{completar=r;}));
    const nueva=jest.fn(()=>Promise.resolve(['nuevo']));
    const {result,rerender}=renderHook(({clave,fn})=>useConsulta(clave,fn),{initialProps:{clave:'vieja',fn:vieja}});
    rerender({clave:'nueva',fn:nueva});
    await waitFor(()=>expect(result.current.datos).toEqual(['nuevo']));
    await act(async()=>completar(['viejo']));
    expect(result.current.datos).toEqual(['nuevo']);
  });
});
