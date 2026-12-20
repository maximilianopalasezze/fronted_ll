import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Solo se instrumenta el segundo build, nunca el que se sirve en Pages.
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __PORTADAS__: {} },
  plugins: [
    react(
      mode === 'cobertura'
        ? {
            babel: { plugins: [['istanbul', { include: ['src/**/*.{js,jsx}'] }]] },
          }
        : {},
    ),
    tailwindcss(),
  ],
}))
