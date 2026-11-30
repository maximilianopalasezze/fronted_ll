import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { servidorPruebas } from './server.js';

beforeAll(() => servidorPruebas.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  servidorPruebas.resetHandlers();
  cleanup();
});
afterAll(() => servidorPruebas.close());
