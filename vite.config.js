import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/advent-calendar-for-my-sweetheart/',
  server: { host: true, port: 5173 },
  preview: { host: true },
  build: {
    target: 'es2019',
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        soan: resolve(import.meta.dirname, 'soan.html'),
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
});
