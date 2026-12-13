import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';
async function iniciar(){
  const {worker}=await import('./mocks/browser.js');
  await worker.start({onUnhandledRequest:'bypass',serviceWorker:{url:import.meta.env.BASE_URL+'mockServiceWorker.js'}});
  // Interfaz de pruebas disponible SOLO en Vite desarrollo; no se publica.
  if (import.meta.env.DEV) {
    const { http, HttpResponse } = await import('msw');
    window.__fitnessTestApi = {
      fallarLista: () => worker.use(http.get('*/api/entrenamientos',
        () => HttpResponse.json({mensaje:'Fallo simulado para Cypress'}, {status:500}))),
      restaurar: () => worker.resetHandlers()
    };
  }
  ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><HashRouter><App/></HashRouter></React.StrictMode>);
}
iniciar().catch(()=>{
  document.getElementById('root').innerHTML='<main style="padding:3rem;color:#fff"><h1>No se pudo iniciar Impulso Fit</h1><p>Comprueba que tu navegador admita Service Workers y recarga la página.</p><button onclick="location.reload()">Reintentar</button></main>';
});
