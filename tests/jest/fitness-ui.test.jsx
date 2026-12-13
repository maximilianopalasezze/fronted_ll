import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, graphql, delay } from 'msw';
import App from '../../src/App.jsx';
import { entrenamientos, detalleEntrenamiento } from '../../src/fitness/data.js';
import { servidorPruebas } from './server.js';

beforeEach(()=>{
  servidorPruebas.use(
    http.get('*/api/entrenamientos',()=>HttpResponse.json(entrenamientos)),
    graphql.link('*/graphql').query('ObtenerDetalleEntrenamiento',({variables})=>{
      const detalle=detalleEntrenamiento(variables?.id);
      return HttpResponse.json(detalle?{data:{entrenamiento:detalle}}:{data:{entrenamiento:null},errors:[{message:'No encontrado'}]});
    })
  );
});
const pantalla=(ruta='/')=>render(<MemoryRouter initialEntries={[ruta]}><App/></MemoryRouter>);
describe('Integración real React + MSW + RTL',()=>{
  test('inicio muestra hero, tres entrenamientos destacados y enlace al catálogo',async()=>{
    pantalla();
    expect(screen.getByRole('heading',{name:/Tu progreso empieza hoy/i})).toBeInTheDocument();
    await screen.findByRole('heading',{name:'Fuerza total'});
    expect(screen.getByRole('heading',{name:'Cardio activo'})).toBeInTheDocument();
    expect(screen.queryByRole('heading',{name:'HIIT energía'})).not.toBeInTheDocument();
  });
  test('catálogo presenta los seis registros del endpoint REST',async()=>{
    pantalla('/entrenamientos');
    await screen.findByRole('heading',{name:'Core estable'});
    expect(screen.getByText('6 entrenamientos encontrados')).toBeInTheDocument();
  });
  test('búsqueda ignora tildes y combina filtro por categoría',async()=>{
    const user=userEvent.setup();pantalla('/entrenamientos');
    await screen.findByRole('heading',{name:'Movilidad consciente'});
    await user.type(screen.getByRole('searchbox'),'MOVILIDAD');
    expect(screen.getByText('1 entrenamientos encontrados')).toBeInTheDocument();
    expect(screen.queryByRole('heading',{name:'Cardio activo'})).not.toBeInTheDocument();
    await user.clear(screen.getByRole('searchbox'));
    await user.selectOptions(screen.getByRole('combobox',{name:'Filtrar por categoría'}),'Fuerza');
    expect(screen.getByText('3 entrenamientos encontrados')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'),'imposible');
    expect(screen.getByRole('heading',{name:'No encontramos entrenamientos'})).toBeInTheDocument();
  });
  test('detalle directo consulta GraphQL, muestra ejercicios, repeticiones y calorías',async()=>{
    pantalla('/entrenamientos/hiit-energia');
    expect(await screen.findByRole('heading',{name:/HIIT energía/})).toBeInTheDocument();
    expect(screen.getByText('Jumping jacks')).toBeInTheDocument();
    expect(screen.getByText('4 × 40 segundos')).toBeInTheDocument();
    expect(screen.getByText('290')).toBeInTheDocument();
  });
  test('navegar desde catálogo y registrar sesión dentro del plan personal',async()=>{
    const user=userEvent.setup();pantalla('/entrenamientos');
    await screen.findByRole('heading',{name:'Fuerza total'});
    await user.click(screen.getByRole('link',{name:/Fuerza total/i}));
    await screen.findByText('Sentadilla con mancuerna');
    await user.click(screen.getByRole('button',{name:'Agregar a mi plan'}));
    expect(screen.getByRole('button',{name:'Ya está en mi plan'})).toBeDisabled();
    await user.click(screen.getByRole('link',{name:'Ver mi plan'}));
    await screen.findByRole('heading',{name:'Mi plan de entrenamiento'});
    expect(screen.getByText(/0 sesiones completadas/)).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:'Marcar completado'}));
    expect(screen.getByText(/1 sesiones completadas/)).toBeInTheDocument();
    expect(localStorage.getItem('impulso-fitness-plan-v1')).toContain('"sesiones":1');
    await user.click(screen.getByRole('button',{name:'Quitar Fuerza total'}));
    expect(screen.getByRole('heading',{name:'Tu plan está vacío'})).toBeInTheDocument();
  });
  test('plan vacío dirige al catálogo y menú móvil abre y cierra',async()=>{
    const user=userEvent.setup();pantalla('/mi-plan');
    expect(await screen.findByRole('heading',{name:'Tu plan está vacío'})).toBeInTheDocument();
    const abrir=screen.getByRole('button',{name:'Abrir menú'});
    await user.click(abrir);
    expect(screen.getByRole('button',{name:'Cerrar menú'})).toHaveAttribute('aria-expanded','true');
    await user.click(screen.getByRole('button',{name:'Cerrar menú'}));
    expect(screen.getByRole('button',{name:'Abrir menú'})).toBeInTheDocument();
  });
  test('detalle de id desconocido muestra mensaje y regreso',async()=>{
    pantalla('/entrenamientos/no-existe');
    expect(await screen.findByRole('heading',{name:'Entrenamiento no encontrado'})).toBeInTheDocument();
    expect(screen.getByRole('link',{name:'Ver entrenamientos'})).toHaveAttribute('href','/entrenamientos');
  });
  test('ruta desconocida muestra 404 y regreso al inicio',async()=>{
    pantalla('/esta-ruta-no-existe');
    expect(screen.getByRole('heading',{name:'Página no encontrada'})).toBeInTheDocument();
    expect(screen.getByRole('link',{name:'Volver al inicio'})).toHaveAttribute('href','/');
  });
  test('error HTTP 500 simulado por MSW muestra alerta y Reintentar recupera pantalla',async()=>{
    const user=userEvent.setup();
    let llamadas=0;
    servidorPruebas.use(http.get('*/api/entrenamientos',()=>{
      llamadas++;return llamadas===1?HttpResponse.json({error:'error'},{status:500}):HttpResponse.json(entrenamientos);
    }));
    pantalla('/entrenamientos');
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar entrenamientos');
    await user.click(screen.getByRole('button',{name:'Reintentar'}));
    await screen.findByRole('heading',{name:'Fuerza total'});
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(llamadas).toBe(2);
  });
  test('actualizar conserva los datos mientras llega REST de MSW',async()=>{
    const user=userEvent.setup();pantalla('/entrenamientos');
    await screen.findByRole('heading',{name:'Core estable'});
    servidorPruebas.use(http.get('*/api/entrenamientos',async()=>{await delay(170);return HttpResponse.json(entrenamientos);}));
    await user.click(screen.getByRole('button',{name:'Actualizar'}));
    expect(screen.getByRole('heading',{name:'Core estable'})).toBeInTheDocument();
    expect(await screen.findByText(/Actualizando entrenamientos/)).toBeInTheDocument();
    await waitFor(()=>expect(screen.queryByText(/Actualizando entrenamientos/)).not.toBeInTheDocument());
  });
  test('detalle con GraphQL fallido informa error y reintento recupera ejercicios',async()=>{
    const user=userEvent.setup();
    let intento=0;
    servidorPruebas.use(graphql.link('*/graphql').query('ObtenerDetalleEntrenamiento',({variables})=>{
      intento++;return intento===1?HttpResponse.json({errors:[{message:'Servicio GraphQL no disponible'}]}):HttpResponse.json({data:{entrenamiento:detalleEntrenamiento(variables.id)}});
    }));
    pantalla('/entrenamientos/movilidad');
    expect(await screen.findByRole('alert')).toHaveTextContent('Servicio GraphQL no disponible');
    await user.click(screen.getByRole('button',{name:'Reintentar'}));
    await screen.findByText('Gato-vaca');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
