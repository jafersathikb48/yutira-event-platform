import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) }
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    setupFiles: ['tests/setup.js'],
    // The integration suite starts an in-memory MongoDB, which can take a while
    // the first time because the server binary is downloaded and cached.
    testTimeout: 30000,
    hookTimeout: 180000,
    fileParallelism: false
  }
});
