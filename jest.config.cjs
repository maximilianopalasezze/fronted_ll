/** Jest con JSDOM compatible con fetch nativo y MSW 2. */
module.exports = {
  testEnvironment: 'jest-fixed-jsdom',
  testEnvironmentOptions: { url: 'http://localhost:5173/semana6/', customExportConditions: ['node', 'node-addons'] },
  transform: { '^.+\\.(mjs|cjs|js|jsx|ts|tsx)$': 'babel-jest' },
  transformIgnorePatterns: [
    '/node_modules/(?!(msw|@mswjs|@open-draft|until-async|rettime|@bundled-es-modules|headers-polyfill|strict-event-emitter|outvariant)/)'
  ],
  setupFilesAfterEnv: ['<rootDir>/tests/jest/setup.js'],
  testMatch: ['<rootDir>/tests/jest/**/*.test.[jt]s', '<rootDir>/tests/jest/**/*.test.jsx'],
  collectCoverageFrom: ['src/**/*.{js,jsx}','!src/main.jsx','!src/mocks/browser.js'],
  coverageProvider: 'babel',
  coverageReporters: ['text','text-summary','html','json-summary','lcov'],
  coverageDirectory: 'coverage',
  coverageThreshold: { global: { statements: 50, functions: 50, lines: 50 } },
  testTimeout: 16000, clearMocks: true
};
