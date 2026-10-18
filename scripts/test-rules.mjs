#!/usr/bin/env node
// Placeholder for Firestore security-rules tests.
//
// Phase P4 of the relaunch (docs/relaunch/TRACKER.md) replaces this with:
//   firebase emulators:exec --only firestore --project demo-creatix \
//     "vitest run --config vitest.rules.config.mts"
// using @firebase/rules-unit-testing against firestore.rules.
//
// Until then this script fails closed:
//   - no firestore.rules            -> skip (exit 0)
//   - deny-all placeholder rules    -> skip (exit 0); every `allow` is `if false`
//   - any rule that can grant access -> fail (exit 1) until the emulator tests are wired
import { existsSync, readFileSync } from 'node:fs';

const RULES_FILE = 'firestore.rules';

if (!existsSync(RULES_FILE)) {
  console.log('[test:rules] No Firestore rules yet. Skipping (rules tests arrive in P4).');
  process.exit(0);
}

// Strip comments so commented-out rules do not count.
const source = readFileSync(RULES_FILE, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\/\/.*$/gm, '');

const allowStatements = source.match(/\ballow\b[^;]*;/g) ?? [];
const isDenyAllPlaceholder =
  allowStatements.length > 0 &&
  allowStatements.every((statement) => /:\s*if\s+false\s*;$/.test(statement.trim()));

if (isDenyAllPlaceholder) {
  console.log(
    `[test:rules] ${RULES_FILE} is the deny-all placeholder (every allow is "if false"). Skipping until P4 wires the emulator tests.`,
  );
  process.exit(0);
}

console.error(
  `[test:rules] ${RULES_FILE} contains rules that can grant access, but the emulator-based rules tests are not wired yet. ` +
    'Replace scripts/test-rules.mjs with the P4 emulator runner (see docs/relaunch/TESTING.md).',
);
process.exit(1);
