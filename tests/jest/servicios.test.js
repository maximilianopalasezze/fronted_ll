import { http, HttpResponse, graphql } from 'msw';
import { servidorPruebas } from './server.js';
import { destinos, opcionesDeDestino } from '../../src/data/viajesMock.js';
import { ErrorViajes, CONSULTA_OPCIONES, obtenerDestinos, obtenerOpciones } from '../../src/services/viajesApi.js';

describe('MSW intercepta REST y GraphQL, sin backend externo', () => {
  test('GET destinos devuelve seis registros por handler de producción', async () => {
    const respuesta=await fetch('http://localhost:7401/api/destinos');
    expect(respuesta.status).toBe(200);
    const body=await respuesta.json();
    expect(body).toHaveLength(6);
    expect(body[1].nombre).toBe('Roma');
  });
  test('REST reporta HTTP 500 de manera controlada', async () => {
    const respuesta=await fetch('http://localhost:7401/api/destinos?error=500');
    expect(respuesta.status).toBe(500);
    await expect(respuesta.json()).resolves.toHaveProperty('mensaje');
  });
  test('GraphQL solo regresa vuelos y hoteles del destino solicitado', async () => {
    const respuesta=await fetch('http://localhost:7401/graphql',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({operationName:'ObtenerOpcionesDestino',query:CONSULTA_OPCIONES,variables:{destinoId:'cusco'}})
    });
    expect(respuesta.status).toBe(200);
    const body=await respuesta.json();
    expect(body.data.opcionesDestino.destinoId).toBe('cusco');
    expect(body.data.opcionesDestino.vuelos).toHaveLength(2);
    expect(body.data.opcionesDestino.hoteles).toHaveLength(2);
  });
  test('GraphQL retorna error para un destino inexistente', async () => {
    const respuesta=await fetch('http://localhost:7401/graphql',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({operationName:'ObtenerOpcionesDestino',query:CONSULTA_OPCIONES,variables:{destinoId:'desconocido'}})
    });
    const body=await respuesta.json();
    expect(body.errors[0].message).toMatch(/no hay información/i);
  });
});
describe('Cliente HTTP con validación, caché y tratamiento de errores', () => {
  test('obtiene destinos válidos con REST usando MSW', async () => {
    servidorPruebas.use(http.get('*/api/destinos',()=>HttpResponse.json(destinos)));
    const resultado=await obtenerDestinos({forzar:true});
    expect(resultado).toHaveLength(6);
    expect(resultado[0].pais).toBe('Francia');
  });
  test('deduplica llamadas simultáneas y reutiliza datos en caché', async () => {
    let llamadas=0;
    servidorPruebas.use(http.get('*/api/destinos',()=>{llamadas++;return HttpResponse.json(destinos);}));
    const [uno,dos]=await Promise.all([obtenerDestinos({forzar:true}),obtenerDestinos()]);
    expect(uno).toEqual(dos);
    expect(llamadas).toBe(1);
    await obtenerDestinos();
    expect(llamadas).toBe(1);
  });
  test('rechaza listas malformadas antes de renderizar', async () => {
    servidorPruebas.use(http.get('*/api/destinos',()=>HttpResponse.json([{id:'sin-pais',nombre:'Sin país'}])));
    await expect(obtenerDestinos({forzar:true})).rejects.toThrow('validar la lista');
  });
  test('propaga el estado HTTP al fallar REST', async () => {
    servidorPruebas.use(http.get('*/api/destinos',()=>HttpResponse.json({mensaje:'error'},{status:500})));
    await expect(obtenerDestinos({forzar:true})).rejects.toMatchObject({name:'ErrorViajes',estado:500});
  });
  test('detecta fallos de red con mensajes controlados', async () => {
    servidorPruebas.use(http.get('*/api/destinos',()=>HttpResponse.error()));
    await expect(obtenerDestinos({forzar:true})).rejects.toThrow(/conectar/i);
  });
  test('POST GraphQL incluye variables y devuelve únicamente Roma', async () => {
    let variables;
    servidorPruebas.use(graphql.link('*/graphql').query('ObtenerOpcionesDestino',({variables:vars})=>{
      variables=vars;return HttpResponse.json({data:{opcionesDestino:opcionesDeDestino('roma')}});
    }));
    const resultado=await obtenerOpciones('roma',{forzar:true});
    expect(variables).toEqual({destinoId:'roma'});
    expect(resultado.vuelos[0].aerolinea).toBe('ITA Airways');
    expect(resultado.hoteles[0].nombre).toBe('Roma Centro Suites');
  });
  test('GraphQL rechaza errors y payload sin vuelos/hoteles', async () => {
    servidorPruebas.use(graphql.link('*/graphql').query('ObtenerOpcionesDestino',()=>HttpResponse.json({errors:[{message:'Fallo GraphQL'}]})));
    await expect(obtenerOpciones('paris',{forzar:true})).rejects.toThrow('Fallo GraphQL');
    servidorPruebas.use(graphql.link('*/graphql').query('ObtenerOpcionesDestino',()=>HttpResponse.json({data:{opcionesDestino:{vuelos:[]}}})));
    await expect(obtenerOpciones('paris',{forzar:true})).rejects.toThrow(/No se recibieron/i);
  });
  test('la ausencia de destino impide enviar una consulta', async () => {
    await expect(obtenerOpciones('')).rejects.toBeInstanceOf(ErrorViajes);
  });
});
