import { renderHook, act, waitFor } from '@testing-library/react';
import { useConsultaViajes } from '../../src/hooks/useConsultaViajes.js';

describe('Hook de consultas — reintentos y peticiones tardías', () => {
  test('carga, refresca y mantiene el listado mientras espera el refresh', async () => {
    let resolver;
    const consultar=jest.fn()
      .mockResolvedValueOnce([{id:'paris'}])
      .mockImplementationOnce(()=>new Promise(resolve=>{resolver=resolve;}));
    const {result}=renderHook(()=>useConsultaViajes('destinos',consultar));
    await waitFor(()=>expect(result.current.datos).toEqual([{id:'paris'}]));
    act(()=>result.current.refrescar());
    expect(result.current.actualizando).toBe(true);
    expect(result.current.datos).toEqual([{id:'paris'}]);
    act(()=>resolver([{id:'roma'}]));
    await waitFor(()=>expect(result.current.datos).toEqual([{id:'roma'}]));
    expect(result.current.actualizando).toBe(false);
    expect(consultar).toHaveBeenNthCalledWith(2,{forzar:true});
  });
  test('fallo informa el error y un nuevo intento recupera los datos', async () => {
    const consultar=jest.fn()
      .mockRejectedValueOnce(new Error('Servicio caído'))
      .mockResolvedValueOnce([{id:'cusco'}]);
    const {result}=renderHook(()=>useConsultaViajes('destinos',consultar));
    await waitFor(()=>expect(result.current.error?.message).toBe('Servicio caído'));
    act(()=>result.current.refrescar());
    await waitFor(()=>expect(result.current.datos).toEqual([{id:'cusco'}]));
    expect(result.current.error).toBeNull();
  });
  test('descarta una respuesta anterior al cambiar de destino', async () => {
    let resolverAnterior;
    const anterior=jest.fn(()=>new Promise(resolve=>{resolverAnterior=resolve;}));
    const nueva=jest.fn(()=>Promise.resolve({destinoId:'roma'}));
    const {result,rerender}=renderHook(
      ({clave,consulta})=>useConsultaViajes(clave,consulta),
      {initialProps:{clave:'opciones:paris',consulta:anterior}}
    );
    rerender({clave:'opciones:roma',consulta:nueva});
    await waitFor(()=>expect(result.current.datos).toEqual({destinoId:'roma'}));
    await act(async()=>resolverAnterior({destinoId:'paris'}));
    expect(result.current.datos).toEqual({destinoId:'roma'});
  });
});
