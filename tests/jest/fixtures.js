import { http, HttpResponse, graphql } from 'msw';
import { destinos, opcionesDeDestino } from '../../src/data/viajesMock.js';
import { servidorPruebas } from './server.js';

/** Todas las integraciones siguen pasando por MSW; no se sustituye fetch. */
export function usarRespuestasRapidas() {
  servidorPruebas.use(
    http.get('*/api/destinos', () => HttpResponse.json(destinos)),
    graphql.link('*/graphql').query('ObtenerOpcionesDestino', ({ variables }) => {
      const opcionesDestino = opcionesDeDestino(variables?.destinoId);
      return HttpResponse.json(opcionesDestino
        ? { data: { opcionesDestino } }
        : { data: { opcionesDestino: null }, errors: [{ message: 'Destino inexistente' }] });
    })
  );
}
