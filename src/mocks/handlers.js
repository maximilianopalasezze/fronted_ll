import { http, HttpResponse, graphql, delay } from 'msw';
import { entrenamientos, detalleEntrenamiento } from '../fitness/data.js';
const graphqlApi=graphql.link('*/graphql');
/** Los errores HTTP artificiales se definen en tests, nunca en este mock de producción. */
export const handlers=[
  http.get('*/api/entrenamientos',async()=>{await delay(180);return HttpResponse.json(entrenamientos);}),
  graphqlApi.query('ObtenerDetalleEntrenamiento',async({variables})=>{
    await delay(180);
    const detalle=detalleEntrenamiento(variables?.id);
    if(!detalle)return HttpResponse.json({data:{entrenamiento:null},errors:[{message:'Entrenamiento no encontrado.'}]});
    return HttpResponse.json({data:{entrenamiento:detalle}});
  })
];
