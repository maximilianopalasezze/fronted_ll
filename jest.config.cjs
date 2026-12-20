module.exports = {
  globals: { __PORTADAS__: {} },
  testEnvironment: 'jest-fixed-jsdom',
  testEnvironmentOptions: {
    url: 'http://localhost/biblioteca/',
    customExportConditions: ['node', 'node-addons'],
  },
  transform: { '^.+\\.[cm]?[jt]sx?$': 'babel-jest' },
  transformIgnorePatterns: [
    '/node_modules/(?!(msw|@mswjs|@open-draft|until-async|rettime|@bundled-es-modules|headers-polyfill|strict-event-emitter|outvariant)/)',
  ],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: ['<rootDir>/tests/**/*.test.[jt]s?(x)'],
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  coverageReporters: ['text', 'text-summary', 'html', 'json-summary', 'lcov'],
  coverageDirectory: 'coverage/jest',
  coverageThreshold: { global: { statements: 90, functions: 90, lines: 90, branches: 80 } },
  clearMocks: true,
}
