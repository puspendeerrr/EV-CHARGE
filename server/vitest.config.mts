import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 60000,
    hookTimeout: 60000,
    maxWorkers: 3,
    include: ['src/**/*.test.ts'],
  },
});
