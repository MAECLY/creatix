import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Date bucketing helpers use local time; pin the zone so results are
// identical on every machine and in CI. Workers inherit this env.
process.env.TZ = 'UTC';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // `server-only` throws outside the react-server condition; tests run in plain Node.
      'server-only': fileURLToPath(new URL('./node_modules/server-only/empty.js', import.meta.url)),
    },
  },
  test: {
    // Pure logic runs in Node; files that need the DOM opt in with
    // `// @vitest-environment jsdom` at the top of the file.
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'tests/unit/**/*.test.{ts,tsx}'],
    exclude: ['node_modules/**', '.next/**', 'tests/e2e/**', 'tests/integration/**', 'legacy/**'],
    setupFiles: ['./tests/setup/vitest.setup.ts'],
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      // Route handlers are the main security surface: measure them too.
      include: ['src/lib/**/*.{ts,tsx}', 'src/server/**/*.ts', 'src/config/**/*.ts', 'src/data/**/*.ts', 'src/app/api/**/*.{ts,tsx}'],
      exclude: [
        // Browser-only rendering pipelines (jsPDF / ExcelJS / canvas).
        'src/lib/export-pdf/**',
        'src/lib/export-xlsx/tools/**',
        'src/lib/export-xlsx/core/workbook.ts',
        'src/lib/og-tools.tsx',
      ],
    },
  },
});
