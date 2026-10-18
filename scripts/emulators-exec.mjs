#!/usr/bin/env node
// Runs a command against the Firebase emulators, with no real project:
//   node scripts/emulators-exec.mjs <only> "<command>"
//   e.g. node scripts/emulators-exec.mjs auth "vitest run --config vitest.integration.config.mts"
//
// - Uses the `demo-creatix` project id: `demo-*` projects never reach Google.
// - The Auth emulator runs on Node. Firestore (P4) and the other emulators need
//   Java 11+: JAVA_HOME / PATH, falling back to Homebrew's keg-only OpenJDK
//   (`brew install openjdk`) on macOS.
// - Uses the `firebase` CLI from PATH, otherwise `npx firebase-tools`.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const [only, command] = process.argv.slice(2);
if (!only || !command) {
  console.error('usage: node scripts/emulators-exec.mjs <auth|firestore|auth,firestore> "<command>"');
  process.exit(2);
}

const env = { ...process.env };
const has = (bin, args = ['--version']) => spawnSync(bin, args, { stdio: 'ignore', env }).status === 0;

const needsJava = only.split(',').some((name) => name.trim() !== 'auth');

if (needsJava && !has('java', ['-version'])) {
  const candidates = [
    env.JAVA_HOME && path.join(env.JAVA_HOME, 'bin'),
    '/opt/homebrew/opt/openjdk/bin',
    '/usr/local/opt/openjdk/bin',
  ].filter(Boolean);
  const found = candidates.find((dir) => existsSync(path.join(dir, 'java')));
  if (!found) {
    console.error('[emulators] Java not found. Install it (macOS: `brew install openjdk`; CI: actions/setup-java).');
    process.exit(1);
  }
  env.PATH = `${found}${path.delimiter}${env.PATH}`;
}

const firebase = has('firebase') ? ['firebase'] : ['npx', '--yes', 'firebase-tools@15'];
const args = [...firebase.slice(1), 'emulators:exec', '--only', only, '--project', 'demo-creatix', command];
const result = spawnSync(firebase[0], args, { stdio: 'inherit', env });
process.exit(result.status ?? 1);
