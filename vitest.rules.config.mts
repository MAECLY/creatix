import { defineConfig } from 'vitest/config';

/**
 * Firestore security rules tests against the Firestore emulator. Run through
 * `npm run test:rules`, which starts the emulator
 * (`firebase emulators:exec --only firestore`) and sets FIRESTORE_EMULATOR_HOST.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/rules/**/*.test.ts'],
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
