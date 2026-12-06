import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { destinos, opcionesDeDestino } from '../../src/data/viajesMock.js';
import { reductorConsulta } from '../../src/hooks/useConsultaViajes.js';
import EstadosViajes from '../../src/components/viajes/EstadosViajes.jsx';
import DestinoCard from '../../src/components/viajes/DestinoCard.jsx';
import ViajesLayout from '../../src/components/viajes/ViajesLayout.jsx';
import NoEncontradaViajes from '../../src/pages/viajes/NoEncontradaViajes.jsx';
import { rutaPublica } from '../../src/utils/rutaPublica.js';
import { estiloFotoDestino } from '../../src/utils/imagenesDestinos.js';

describe('Datos de demostración y utilidades de la agencia', () => {
  test('destinos con identificadores únicos, países y actividades', () => {
    expect(destinos).toHaveLength(6);
    expect(new Set(destinos.map(d => d.id)).size).toBe(6);
    for (const destino of destinos) {
      expect(destino.pais).toBeTruthy();
      expect(destino.actividades.length).toBeGreaterThan(1);
      expect(opcionesDeDestino(destino.id).vuelos).toHaveLength(2);
      expect(opcionesDeDestino(destino.id).hoteles).toHaveLength(2);
    }
    expect(opcionesDeDestino('inexistente')).toBeNull();
  });
  test('rutas de imágenes usan el origen real sin confundir las rutas HashRouter', () => {
    expect(rutaPublica('api/destinos')).toBe('http://localhost:5173/semana7/api/destinos');
    expect(estiloFotoDestino('paris').backgroundPosition).toBe('0% 0%');
    expect(estiloFotoDestino('cualquier').backgroundPosition).toBe('50% 50%');
    expect(estiloFotoDestino('roma').backgroundImage).toContain('andes-destinos-sprite.webp');
  });
});
describe('Reductor — estados y protección contra respuestas antiguas', () => {
  const inicial = { clave: 'destinos', datos: [{id:'uno'}], cargando:false, actualizando:false, error:null };
  test('conserva los datos y muestra actualización en segundo plano', () => {
    const estado = reductorConsulta(inicial, {tipo:'inicio',clave:'destinos'});
    expect(estado).toMatchObject({ datos:inicial.datos, actualizando:true, cargando:false });
    expect(reductorConsulta(estado,{tipo:'exito',clave:'viejo',datos:[]})).toBe(estado);
    expect(reductorConsulta(estado,{tipo:'fallo',clave:'viejo',error:new Error()})).toBe(estado);
    expect(reductorConsulta(estado,{tipo:'exito',clave:'destinos',datos:[{id:'dos'}]})).toMatchObject({actualizando:false,datos:[{id:'dos'}]});
  });
  test('cambiar de clave descarta el dato anterior y admite errores y recuperación', () => {
    const nuevo = reductorConsulta(inicial,{tipo:'inicio',clave:'opciones:roma'});
    expect(nuevo).toMatchObject({clave:'opciones:roma',datos:null,cargando:true});
    const fallido = reductorConsulta(nuevo,{tipo:'fallo',clave:'opciones:roma',error:new Error('Sin conexión')});
    expect(fallido.error.message).toBe('Sin conexión');
    expect(fallido.cargando).toBe(false);
    expect(reductorConsulta(fallido,{tipo:'inicio',clave:'opciones:roma'})).toMatchObject({cargando:true,error:null});
    expect(reductorConsulta(inicial,{tipo:'cualquiera'})).toBe(inicial);
  });
});
describe('Componentes reutilizables probados con React Testing Library', () => {
  test('Estado de carga accesible y aviso de actualización sin ocultar contenido', () => {
    const {rerender} = render(<EstadosViajes cargando hayDatos={false} etiqueta="destinos" refrescar={()=>{}} />);
    expect(screen.getByLabelText('Cargando destinos')).toHaveAttribute('aria-busy','true');
    rerender(<EstadosViajes cargando={false} actualizando hayDatos etiqueta="destinos" refrescar={()=>{}} />);
    expect(screen.getByText(/Actualizando destinos sin ocultar/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Cargando destinos')).not.toBeInTheDocument();
  });
  test('error informa el problema y el botón Reintentar ejecuta callback', async () => {
    const user = userEvent.setup();
    const refrescar = jest.fn();
    render(<EstadosViajes cargando={false} error={new Error('Servidor desconectado')} refrescar={refrescar} etiqueta="viajes" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Servidor desconectado');
    await user.click(screen.getByRole('button',{name:'Reintentar'}));
    expect(refrescar).toHaveBeenCalledTimes(1);
  });
  test('DestinoCard tiene ruta interna y fotografía con nombre accesible', () => {
    render(<MemoryRouter><DestinoCard destino={destinos[1]}/></MemoryRouter>);
    expect(screen.getByRole('link',{name:/Roma/i})).toHaveAttribute('href','/destinos/roma');
    expect(screen.getByRole('img',{name:'Fotografía de Roma'})).toBeInTheDocument();
  });
  test('menú móvil permite abrir, seguir una ruta y cerrar', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><ViajesLayout/></MemoryRouter>);
    const abrir = screen.getByRole('button',{name:'Abrir menú'});
    expect(abrir).toHaveAttribute('aria-expanded','false');
    await user.click(abrir);
    expect(screen.getByRole('button',{name:'Cerrar menú'})).toHaveAttribute('aria-expanded','true');
    await user.click(screen.getByRole('button',{name:'Cerrar menú'}));
    expect(screen.getByRole('button',{name:'Abrir menú'})).toBeInTheDocument();
  });
  test('página no encontrada ofrece enlace de regreso sin recarga', () => {
    render(<MemoryRouter><NoEncontradaViajes/></MemoryRouter>);
    expect(screen.getByRole('heading',{name:'404'})).toBeInTheDocument();
    expect(screen.getByRole('link',{name:/Volver al inicio/i})).toHaveAttribute('href','/');
  });
});
