import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/**
 * Integration tests against the Firebase Auth emulator. Run through
 * `npm run test:integration`, which starts the emulator
 * (`firebase emulators:exec --only auth`) and sets FIREBASE_AUTH_EMULATOR_HOST.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'server-only': fileURLToPath(new URL('./node_modules/server-only/empty.js', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/integration/**/*.test.ts'],
    restoreMocks: true,
    unstubEnvs: true,
    // One emulator shared by every file: keep them sequential.
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
