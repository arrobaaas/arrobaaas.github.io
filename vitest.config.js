// Configuración de Vitest: jsdom simula el navegador (DOM, localStorage).
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
  },
});
