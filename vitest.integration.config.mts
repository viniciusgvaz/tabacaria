
import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(
        new URL('./src', import.meta.url)
      ),
    },
  },

  test: {
    environment: 'node',
    globals: true,

    setupFiles: [
      './tests/integration/setup.ts',
    ],

    include: [
      'tests/integration/**/*.test.ts',
    ],

    fileParallelism: false,
    maxWorkers: 1,
    isolate: true,

    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
