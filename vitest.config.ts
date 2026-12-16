import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

// `defineConfig` aynan `vitest/config` dan: shunda `test` maydonini TypeScript taniydi.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/storage-polyfill.ts', './src/test/node-compat.ts', './src/test/setup.ts'],
      css: false,
      testTimeout: 15000,
      include: ['src/**/*.test.{ts,tsx}'],
    },
  }),
);
