import { graphql, http, HttpResponse } from 'msw';
import { entrenamientos, detalleEntrenamiento } from '../../src/fitness/data.js';
import { servidorPruebas } from './server.js';
import { CONSULTA_DETALLE, ErrorFitness, limpiarCacheFitness, obtenerDetalle, obtenerEntrenamientos } from '../../src/fitness/api.js';
import { rutaPublica } from '../../src/utils/rutaPublica.js';

describe('Datos y contrato REST/GraphQL en MSW',()=>{
  test('el mock contiene títulos, categorías y duraciones de seis entrenamientos',()=>{
    expect(entrenamientos).toHaveLength(6);
    expect(new Set(entrenamientos.map(e=>e.id)).size).toBe(6);
    expect(entrenamientos.every(e=>e.duracion>0&&e.categoria&&e.titulo)).toBe(true);
    expect(detalleEntrenamiento('fuerza-total').ejercicios).toHaveLength(4);
    expect(detalleEntrenamiento('no-existe')).toBeNull();
    expect(detalleEntrenamiento('cardio-activo').calorias).toBe(220);
  });
  test('GET /api/entrenamientos trae el listado en formato JSON',async()=>{
    const res=await fetch('http://localhost:7317/api/entrenamientos');
    expect(res.status).toBe(200);
    expect((await res.json())[0].titulo).toBe('Fuerza total');
  });
  test('GraphQL POST usa la operación nombrada y entrega solo el id pedido',async()=>{
    const res=await fetch('http://localhost:7317/graphql',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({operationName:'ObtenerDetalleEntrenamiento',query:CONSULTA_DETALLE,variables:{id:'core-estable'}})
    });
    const body=await res.json();
    expect(body.data.entrenamiento.entrenamientoId).toBe('core-estable');
    expect(body.data.entrenamiento.ejercicios[0].repeticiones).toBe('3 × 10 por lado');
  });
  test('GraphQL mock informa si el id no existe',async()=>{
    const res=await fetch('http://localhost:7317/graphql',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({operationName:'ObtenerDetalleEntrenamiento',query:CONSULTA_DETALLE,variables:{id:'nada'}})
    });
    const body=await res.json();
    expect(body.errors[0].message).toMatch(/no encontrado/i);
  });
});
describe('Cliente HTTP profesional — caché, validación, errores y reintentos',()=>{
  test('obtiene los entrenamientos con REST y valida campos',async()=>{
    expect(await obtenerEntrenamientos({forzar:true})).toHaveLength(6);
    expect((await obtenerEntrenamientos())[1].categoria).toBe('Cardio');
  });
  test('evita peticiones duplicadas y sirve caché; limpia el estado entre pruebas',async()=>{
    let llamadas=0;
    servidorPruebas.use(http.get('*/api/entrenamientos',()=>{llamadas++;return HttpResponse.json(entrenamientos);}));
    const [a,b]=await Promise.all([obtenerEntrenamientos(),obtenerEntrenamientos()]);
    expect(a).toEqual(b);
    await obtenerEntrenamientos();
    expect(llamadas).toBe(1);
    limpiarCacheFitness();
    await obtenerEntrenamientos();
    expect(llamadas).toBe(2);
  });
  test('forzar invalida caché y hace una consulta nueva',async()=>{
    let llamadas=0;
    servidorPruebas.use(http.get('*/api/entrenamientos',()=>{llamadas++;return HttpResponse.json(entrenamientos);}));
    await obtenerEntrenamientos();
    await obtenerEntrenamientos({forzar:true});
    expect(llamadas).toBe(2);
  });
  test('error HTTP 500 se define solo en test y conserva su código',async()=>{
    servidorPruebas.use(http.get('*/api/entrenamientos',()=>HttpResponse.json({error:'Falló'},{status:500})));
    await expect(obtenerEntrenamientos({forzar:true})).rejects.toMatchObject({name:'ErrorFitness',estado:500});
    servidorPruebas.resetHandlers();
    expect(await obtenerEntrenamientos({forzar:true})).toHaveLength(6);
  });
  test('detecta error de red y muestra mensaje de conexión',async()=>{
    servidorPruebas.use(http.get('*/api/entrenamientos',()=>HttpResponse.error()));
    await expect(obtenerEntrenamientos({forzar:true})).rejects.toThrow(/conectar/i);
  });
  test('rechaza estructura incorrecta de la lista antes de mostrarse',async()=>{
    servidorPruebas.use(http.get('*/api/entrenamientos',()=>HttpResponse.json([{id:'x',titulo:'Sin duración'}])));
    await expect(obtenerEntrenamientos({forzar:true})).rejects.toThrow(/incorrectos/i);
  });
  test('rechaza un cuerpo JSON inválido',async()=>{
    servidorPruebas.use(http.get('*/api/entrenamientos',()=>new HttpResponse('no-json',{headers:{'Content-Type':'application/json'}})));
    await expect(obtenerEntrenamientos({forzar:true})).rejects.toThrow(/no válida/i);
  });
  test('obtiene el detalle por GraphQL con variables específicas',async()=>{
    let recibido;
    servidorPruebas.use(graphql.link('*/graphql').query('ObtenerDetalleEntrenamiento',({variables})=>{
      recibido=variables;return HttpResponse.json({data:{entrenamiento:detalleEntrenamiento(variables.id)}});
    }));
    const e=await obtenerDetalle('piernas-gluteos',{forzar:true});
    expect(recibido).toEqual({id:'piernas-gluteos'});
    expect(e.ejercicios[0].nombre).toBe('Sentadilla goblet');
  });
  test('GraphQL rechaza errores y respuestas malformadas',async()=>{
    servidorPruebas.use(graphql.link('*/graphql').query('ObtenerDetalleEntrenamiento',()=>HttpResponse.json({errors:[{message:'Fallo de GraphQL'}]})));
    await expect(obtenerDetalle('movilidad',{forzar:true})).rejects.toThrow('Fallo de GraphQL');
    servidorPruebas.use(graphql.link('*/graphql').query('ObtenerDetalleEntrenamiento',()=>HttpResponse.json({data:{entrenamiento:{entrenamientoId:'movilidad',calorias:10,ejercicios:[{id:'x'}]}}})));
    await expect(obtenerDetalle('movilidad',{forzar:true})).rejects.toThrow(/validar/i);
  });
  test('impide consultar un id vacío',async()=>{
    await expect(obtenerDetalle('')).rejects.toBeInstanceOf(ErrorFitness);
  });
  test('descarta una respuesta atrasada cuando otra generación invalida la caché',async()=>{
    let finalizar;
    let llamadas=0;
    servidorPruebas.use(http.get('*/api/entrenamientos',()=>{
      llamadas++;
      if(llamadas===1)return new Promise(r=>{finalizar=r;});
      return HttpResponse.json(entrenamientos.slice(0,2));
    }));
    const antigua=obtenerEntrenamientos();
    await new Promise(r=>setTimeout(r,30));
    const reciente=await obtenerEntrenamientos({forzar:true});
    expect(reciente).toHaveLength(2);
    finalizar(HttpResponse.json(entrenamientos));
    expect(await antigua).toHaveLength(6);
    expect(await obtenerEntrenamientos()).toHaveLength(2);
  });
  test('ruta absoluta funciona desde HashRouter para REST',()=>{
    expect(rutaPublica('api/entrenamientos')).toContain('/semana8/api/entrenamientos');
  });
});
