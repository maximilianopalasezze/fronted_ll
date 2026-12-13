import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { servidorPruebas } from './server.js';
import { limpiarCacheFitness } from '../../src/fitness/api.js';
beforeAll(()=>servidorPruebas.listen({onUnhandledRequest:'error'}));
beforeEach(()=>{limpiarCacheFitness();localStorage.clear();});
afterEach(()=>{servidorPruebas.resetHandlers();limpiarCacheFitness();cleanup();});
afterAll(()=>servidorPruebas.close());
