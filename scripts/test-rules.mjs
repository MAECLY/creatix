#!/usr/bin/env node
// Placeholder for Firestore security-rules tests.
//
// Phase P4 of the relaunch (docs/relaunch/TRACKER.md) replaces this with:
//   firebase emulators:exec --only firestore --project demo-creatix \
//     "vitest run --config vitest.rules.config.mts"
// using @firebase/rules-unit-testing against firestore.rules.
//
// Until then it exits successfully so `npm run test:rules` can already be
// wired into local gates and CI without failing.
import { existsSync } from 'node:fs';

if (existsSync('firestore.rules')) {
  console.warn(
    '[test:rules] firestore.rules found, but the emulator-based rules tests are not wired yet (P4). Skipping.',
  );
} else {
  console.log('[test:rules] No Firestore rules yet. Skipping (rules tests arrive in P4).');
}
