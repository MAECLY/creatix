#!/usr/bin/env node
// Generates THIRD-PARTY-NOTICES.md from the production dependencies in
// package-lock.json (every package not marked `dev` or `devOptional`).
//
//   npm run notices            rewrite THIRD-PARTY-NOTICES.md
//   npm run notices -- --check exit 1 if the file is out of date
//
// The licence comes from the lockfile; when the lockfile has none, from the
// installed package.json (`license`, or the legacy `licenses` array), then from
// the first lines of its LICENSE file. Each licence expression is checked
// against a list of licences compatible with AGPL-3.0; anything else is
// flagged for review in the generated file and makes the script exit 1.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUTPUT = 'THIRD-PARTY-NOTICES.md';

/** Licences that may be combined with AGPL-3.0 code (SPDX ids). */
export const AGPL_COMPATIBLE = new Set([
  '0BSD',
  'AGPL-3.0',
  'AGPL-3.0-only',
  'AGPL-3.0-or-later',
  'Apache-2.0',
  'BlueOak-1.0.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'CC-BY-3.0',
  'CC-BY-4.0',
  'CC0-1.0',
  'GPL-3.0',
  'GPL-3.0-only',
  'GPL-3.0-or-later',
  'ISC',
  'LGPL-2.1-or-later',
  'LGPL-3.0',
  'LGPL-3.0-only',
  'LGPL-3.0-or-later',
  'MIT',
  'MIT-0',
  'MPL-2.0',
  'Python-2.0',
  'Unlicense',
  'WTFPL',
  'Zlib',
]);

const ALIASES = {
  Apache: 'Apache-2.0',
  'Apache 2.0': 'Apache-2.0',
  'Apache License 2.0': 'Apache-2.0',
  BSD: 'BSD-3-Clause',
};

/** Normalises a licence string from package metadata to an SPDX-ish expression. */
export function normaliseLicense(raw) {
  if (!raw) return null;
  const value = String(raw).trim();
  return ALIASES[value] ?? value;
}

/**
 * Splits an SPDX expression into alternatives (OR) of conjunctions (AND).
 * Parentheses are flattened, which is enough for the expressions npm packages
 * use in practice ("(MIT OR Apache-2.0)", "Apache-2.0 AND MIT").
 */
function alternatives(expression) {
  return expression
    .replace(/[()]/g, ' ')
    .split(/\s+OR\s+/i)
    .map((alt) => alt.split(/\s+AND\s+/i).map((id) => id.trim()).filter(Boolean));
}

/** True when at least one alternative is made only of AGPL-compatible licences. */
export function isAgplCompatible(expression) {
  if (!expression) return false;
  return alternatives(normaliseLicense(expression)).some(
    (ids) => ids.length > 0 && ids.every((id) => AGPL_COMPATIBLE.has(id)),
  );
}

function sniffLicenseFile(dir) {
  if (!existsSync(dir)) return null;
  const file = readdirSync(dir).find((name) => /^(licen[cs]e|copying)(\.|$)/i.test(name));
  if (!file) return null;
  const head = readFileSync(join(dir, file), 'utf8').slice(0, 2000);
  if (/Apache License[\s\S]*Version 2\.0/i.test(head)) return 'Apache-2.0';
  if (/Permission is hereby granted, free of charge/i.test(head)) return 'MIT';
  if (/Permission to use, copy, modify, and\/or distribute/i.test(head)) return 'ISC';
  if (/Redistribution and use in source and binary forms/i.test(head)) return 'BSD-3-Clause';
  return null;
}

function licenseFromInstalled(path) {
  const dir = join(ROOT, path);
  const manifest = join(dir, 'package.json');
  if (existsSync(manifest)) {
    const pkg = JSON.parse(readFileSync(manifest, 'utf8'));
    if (typeof pkg.license === 'string') return normaliseLicense(pkg.license);
    if (pkg.license?.type) return normaliseLicense(pkg.license.type);
    if (Array.isArray(pkg.licenses) && pkg.licenses.length > 0) {
      return pkg.licenses.map((l) => normaliseLicense(l.type ?? l)).join(' OR ');
    }
  }
  return sniffLicenseFile(dir);
}

/**
 * Production packages from a lockfile v2/v3 `packages` map.
 * @param {{ packages?: Record<string, Record<string, unknown>> }} lock
 * @param {(path: string) => string | null} [resolveMissing] licence lookup for entries without one
 */
export function collectProductionPackages(lock, resolveMissing = (_path) => null) {
  const rows = new Map();
  for (const [path, meta] of Object.entries(lock.packages ?? {})) {
    if (!path || meta.dev || meta.devOptional || meta.link) continue;
    const name = meta.name ?? path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length);
    const version = meta.version ?? '';
    const key = `${name}@${version}`;
    if (rows.has(key)) continue;
    const license = normaliseLicense(meta.license) ?? resolveMissing(path) ?? 'UNKNOWN';
    rows.set(key, { name, version, license, optional: Boolean(meta.optional) });
  }
  return [...rows.values()].sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
}

const escapeCell = (value) => String(value).replace(/\|/g, '\\|');

export function renderNotices(rows) {
  const flagged = rows.filter((row) => !isAgplCompatible(row.license));
  const counts = new Map();
  for (const row of rows) counts.set(row.license, (counts.get(row.license) ?? 0) + 1);
  const summary = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const lines = [
    '# Third-party notices',
    '',
    'Creatix is licensed under the GNU Affero General Public License v3.0 (see',
    '`LICENSE`). It is built on the open-source packages listed below. Each one',
    'keeps its own licence, and its full licence text and copyright notice ship',
    'inside the package (`node_modules/<name>/LICENSE`) and in the source',
    'distribution of the package on npm.',
    '',
    '<!-- Generated by scripts/notices.mjs. Do not edit by hand: run `npm run notices`. -->',
    '',
    '## How this list is made',
    '',
    '`npm run notices` reads `package-lock.json` and lists every package that is',
    'not a development dependency, that is, everything the production build and',
    'the server can load. Packages marked *optional* are platform-specific',
    'binaries (for example the image library used by Next.js); only the one for',
    'the host platform is installed. Development tools (ESLint, TypeScript,',
    'Vitest, Playwright and similar) are not distributed and are not listed.',
    '',
    'Each licence is checked against the licences compatible with AGPL-3.0. A',
    'package whose licence is unknown or not on that list is flagged below and',
    'makes the script fail until it is reviewed.',
    '',
    '## Summary',
    '',
    `${rows.length} production packages.`,
    '',
    '| Licence | Packages |',
    '|---|---:|',
    ...summary.map(([license, count]) => `| ${escapeCell(license)} | ${count} |`),
    '',
    '## Licences to review',
    '',
  ];

  if (flagged.length === 0) {
    lines.push('None. Every production dependency is under a licence compatible with AGPL-3.0.');
  } else {
    lines.push('These packages have a licence that is unknown or may not be compatible with AGPL-3.0:', '');
    lines.push('| Package | Version | Licence |', '|---|---|---|');
    for (const row of flagged) lines.push(`| ${escapeCell(row.name)} | ${row.version} | ${escapeCell(row.license)} |`);
  }

  lines.push(
    '',
    '## LGPL components',
    '',
    'The `@img/sharp-libvips-*` packages are optional, prebuilt copies of libvips',
    '(LGPL-3.0-or-later) that Next.js uses through `sharp` to optimise images.',
    'They are dynamically linked and unmodified; their source is available at',
    'https://github.com/lovell/sharp-libvips.',
    '',
    '## Packages',
    '',
    '| Package | Version | Licence | Optional |',
    '|---|---|---|---|',
    ...rows.map(
      (row) => `| ${escapeCell(row.name)} | ${row.version} | ${escapeCell(row.license)} | ${row.optional ? 'yes' : ''} |`,
    ),
    '',
  );
  return lines.join('\n');
}

function main() {
  const lock = JSON.parse(readFileSync(join(ROOT, 'package-lock.json'), 'utf8'));
  const rows = collectProductionPackages(lock, licenseFromInstalled);
  const content = renderNotices(rows);
  const target = join(ROOT, OUTPUT);
  const flagged = rows.filter((row) => !isAgplCompatible(row.license));

  if (process.argv.includes('--check')) {
    const current = existsSync(target) ? readFileSync(target, 'utf8') : '';
    if (current !== content) {
      console.error(`[notices] ${OUTPUT} is out of date. Run \`npm run notices\` and commit the result.`);
      process.exit(1);
    }
    console.log(`[notices] ${OUTPUT} is up to date (${rows.length} packages).`);
  } else {
    writeFileSync(target, content);
    console.log(`[notices] Wrote ${OUTPUT} (${rows.length} packages).`);
  }

  if (flagged.length > 0) {
    console.error(`[notices] ${flagged.length} package(s) need a licence review:`);
    for (const row of flagged) console.error(`  - ${row.name}@${row.version}: ${row.license}`);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
