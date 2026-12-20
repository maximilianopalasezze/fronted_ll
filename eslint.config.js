import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import hooks from 'eslint-plugin-react-hooks'

export default [
  {
    ignores: [
      'dist*/**',
      'coverage/**',
      'artifacts/**',
      'public/**',
      'cypress/videos/**',
      'cypress/screenshots/**',
    ],
  },
  {
    files: ['**/*.{js,jsx,cjs,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node, __PORTADAS__: 'readonly' },
    },
    plugins: { react, 'react-hooks': hooks },
    rules: {
      ...js.configs.recommended.rules,
      'react/jsx-uses-vars': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'react/jsx-key': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-duplicate-imports': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
  { files: ['tests/**'], languageOptions: { globals: globals.jest } },
  {
    files: ['cypress/**/*.js'],
    languageOptions: {
      globals: { ...globals.mocha, expect: 'readonly', cy: 'readonly', Cypress: 'readonly' },
    },
  },
]
