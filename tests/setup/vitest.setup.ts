import '@testing-library/jest-dom/vitest';

// Unit tests always use the in-memory data stores, even when the shell has
// Firebase or emulator variables set. The Firestore stores are covered by the
// emulator suites (`npm run test:integration`).
process.env.DATA_BACKEND = 'memory';

// Node >= 25 ships its own (disabled unless --localstorage-file is set)
// `localStorage` / `sessionStorage` globals, which shadow the jsdom ones that
// Vitest installs. Re-point them at jsdom's Storage so DOM tests behave the
// same on every Node version (CI runs 20 and 22, where this is a no-op).
const dom = (globalThis as { jsdom?: { window: Window } }).jsdom;
if (dom) {
  for (const key of ['localStorage', 'sessionStorage'] as const) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value: dom.window[key],
    });
  }
}
