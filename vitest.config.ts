import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // next-intl imports `next/navigation` without a file extension, which Node's ESM loader
    // rejects; letting Vite process next-intl resolves it.
    server: { deps: { inline: ['next-intl'] } },
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Routes are covered by Playwright and the theme is configuration; unit coverage is for
      // components, hooks and lib code.
      exclude: ['src/**/*.test.{ts,tsx}', 'src/app/**', 'src/types/**', 'src/theme/**'],
      reporter: ['text', 'lcov'],
      thresholds: { lines: 80, functions: 80, statements: 80, branches: 75 },
    },
  },
});
