import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    testTimeout: 30_000,
    hookTimeout: 30_000,
    maxConcurrency: 1,
    sequence: { concurrent: false },
    reporters: ['verbose'],
  },
});
