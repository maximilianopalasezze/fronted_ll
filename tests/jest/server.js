import { setupServer } from 'msw/node';
import { handlers } from '../../src/mocks/handlers.js';
export const servidorPruebas = setupServer(...handlers);
