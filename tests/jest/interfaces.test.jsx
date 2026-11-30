import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, graphql, delay } from 'msw';
import App from '../../src/App.jsx';
import { destinos, opcionesDeDestino } from '../../src/data/viajesMock.js';
import { servidorPruebas } from './server.js';
import { usarRespuestasRapidas } from './fixtures.js';

beforeEach(() => usarRespuestasRapidas());
function pantalla(ruta = '/') {
  return render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
}

describe('Interfaz completa con React Router y React Testing Library', () => {
  test('Inicio muestra hero y primeros tres destinos solicitados por MSW', async () => {
    pantalla();
    expect(screen.getByRole('heading',{name:/Tu próximo viaje/i})).toBeInTheDocument();
    expect(screen.getByRole('img',{name:/Globo terráqueo/i})).toBeInTheDocument();
    await screen.findByRole('heading',{name:'París'});
    expect(screen.getByRole('heading',{name:'Roma'})).toBeInTheDocument();
    expect(screen.getByRole('heading',{name:'Tokio'})).toBeInTheDocument();
    expect(screen.queryByRole('heading',{name:'Cancún'})).not.toBeInTheDocument();
  });
  test('catálogo obtiene destinos de REST y permite búsqueda sin tildes', async () => {
    const user=userEvent.setup();
    pantalla('/destinos');
    await screen.findByRole('heading',{name:'Cancún'});
    expect(screen.getByText('6 destinos encontrados')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'),'cancun');
    expect(screen.getByText('1 destinos encontrados')).toBeInTheDocument();
    expect(screen.getByRole('heading',{name:'Cancún'})).toBeInTheDocument();
    expect(screen.queryByRole('heading',{name:'París'})).not.toBeInTheDocument();
  });
  test('filtrar por continente y mostrar estado vacío', async () => {
    const user=userEvent.setup();
    pantalla('/destinos');
    await screen.findByRole('heading',{name:'Roma'});
    await user.selectOptions(screen.getByRole('combobox',{name:'Filtrar por región'}),'Europa');
    expect(screen.getByText('3 destinos encontrados')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'),'islandia');
    expect(screen.getByRole('heading',{name:'No encontramos destinos'})).toBeInTheDocument();
  });
  test('seleccionar destino navega al detalle y obtiene sus vuelos y hoteles GraphQL', async () => {
    const user=userEvent.setup();
    pantalla('/destinos');
    await screen.findByRole('heading',{name:'Roma'});
    await user.click(screen.getByRole('link',{name:/Roma/i}));
    await screen.findByText('ITA Airways');
    expect(screen.getByRole('heading',{name:'Vuelos disponibles'})).toBeInTheDocument();
    expect(screen.getByRole('heading',{name:'Hoteles disponibles'})).toBeInTheDocument();
    expect(screen.getByText('Roma Centro Suites')).toBeInTheDocument();
    expect(screen.getByText(/945.000/)).toBeInTheDocument();
    expect(screen.queryByText('Hôtel Lumière')).not.toBeInTheDocument();
  });
  test('detalle accedido directamente por enlace muestra solamente opciones de Cusco', async () => {
    pantalla('/destinos/cusco');
    expect(await screen.findByText('Andes Boutique')).toBeInTheDocument();
    expect(screen.getByText('LATAM Airlines')).toBeInTheDocument();
    expect(screen.getByText('Machu Picchu')).toBeInTheDocument();
  });
  test('permite seleccionar vuelo y hotel, completar resumen y limpiarlo', async () => {
    const user=userEvent.setup();
    pantalla('/destinos/roma');
    await screen.findByText('ITA Airways');
    await user.click(screen.getAllByRole('button',{name:'Elegir vuelo'})[0]);
    expect(screen.getByRole('button',{name:'Vuelo seleccionado'})).toHaveAttribute('aria-pressed','true');
    await user.click(screen.getAllByRole('button',{name:'Elegir hotel'})[0]);
    expect(screen.getByRole('region',{name:'Resumen de tu viaje'})).toHaveTextContent('ITA Airways');
    expect(screen.getByRole('region',{name:'Resumen de tu viaje'})).toHaveTextContent('Roma Centro Suites');
    expect(screen.getByText(/¡Selección completa!/)).toBeInTheDocument();
    expect(screen.getByText(/Esta selección no crea ninguna reserva/)).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:'Limpiar selección'}));
    expect(screen.queryByRole('region',{name:'Resumen de tu viaje'})).not.toBeInTheDocument();
  });
  test('una ruta inexistente muestra pantalla 404 sin romper navegación', async () => {
    pantalla('/algo-que-no-existe');
    expect(await screen.findByRole('heading',{name:'404'})).toBeInTheDocument();
    expect(screen.getByRole('link',{name:/Volver al inicio/i})).toHaveAttribute('href','/');
  });
  test('un id no registrado informa que el destino es desconocido', async () => {
    pantalla('/destinos/atlantida');
    expect(await screen.findByRole('heading',{name:'No encontramos este destino'})).toBeInTheDocument();
    expect(screen.getByRole('link',{name:'Ver destinos'})).toHaveAttribute('href','/destinos');
  });
  test('actualización mantiene vuelos y hoteles en pantalla mientras llegan nuevas respuestas', async () => {
    const user=userEvent.setup();
    pantalla('/destinos/roma');
    await screen.findByText('ITA Airways');
    servidorPruebas.use(
      http.get('*/api/destinos',async()=>{await delay(180);return HttpResponse.json(destinos);}),
      graphql.link('*/graphql').query('ObtenerOpcionesDestino',async({variables})=>{
        await delay(220);
        return HttpResponse.json({data:{opcionesDestino:opcionesDeDestino(variables.destinoId)}});
      })
    );
    await user.click(screen.getByRole('button',{name:'Actualizar información'}));
    expect(await screen.findByText(/Actualizando las opciones de viaje/)).toBeInTheDocument();
    expect(screen.getByText('ITA Airways')).toBeInTheDocument();
    expect(screen.getByText('Roma Centro Suites')).toBeInTheDocument();
    await waitFor(()=>expect(screen.queryByText(/Actualizando las opciones de viaje/)).not.toBeInTheDocument());
  });
});
