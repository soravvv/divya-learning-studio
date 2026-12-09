import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` (from the starter) keeps asset URLs relative, so the build works
// from any host path. Vitest settings live here too, so there is one config.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: ['chrome100', 'firefox100', 'safari15', 'edge100'],
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    css: false,
  },
});
