# Testing Creatix

This page explains how to run the test suites. Phase P1 of the relaunch added them (see [TRACKER.md](./TRACKER.md)).

| Layer | Tool | Where | Command |
|---|---|---|---|
| Unit / integration | Vitest 4 (+ jsdom, Testing Library) | `tests/unit/**` | `npm test` |
| Coverage | `@vitest/coverage-v8` | `coverage/` | `npm run test:coverage` |
| E2E smoke | Playwright (Chromium, desktop + Pixel 7) | `tests/e2e/**` | `npm run test:e2e` |
| Auth + data integration | Vitest + Auth and Firestore emulators | `tests/integration/**` | `npm run test:integration` |
| Auth + data E2E | Playwright + Auth and Firestore emulators + YouTube fixture server | `tests/e2e-auth/**` | `npm run test:e2e:auth` |
| Firestore rules | Vitest + `@firebase/rules-unit-testing` + Firestore emulator | `tests/rules/**` | `npm run test:rules` |

Supported Node versions: 22 and 24 (CI runs both). firebase-admin 14 and `@google-cloud/firestore` 9 require Node 22+ (`engines` in package.json). Use `npm`, because the repo commits `package-lock.json`.

## Quick start

```bash
npm ci
npm test                 # all unit tests, once
npm run test:watch       # watch mode
npm run test:coverage    # text summary + HTML report in coverage/index.html

npm run test:e2e:install # first time only: downloads Chromium
npm run test:e2e         # starts `next dev` on :3100 and runs the smoke suite
```

## Unit tests (Vitest)

- Config: `vitest.config.mts`. Tests run in the Node environment by default. A file that needs the DOM opts in with `// @vitest-environment jsdom` on its first line. Examples: `cookies.test.ts`, `export-csv.test.ts`, `components/*.test.tsx`.
- `TZ` is pinned to `UTC`, so date bucketing (monthly/yearly stats, best upload day/hour) gives the same result on every machine.
- `@/` resolves to `src/`, as in the app.
- `tests/setup/vitest.setup.ts` sets `DATA_BACKEND=memory` (unit tests never touch Firestore, even with emulator variables in the shell) and loads the `jest-dom` matchers. It also points `localStorage` and `sessionStorage` at jsdom's storage. Node 25 and later ship their own (disabled) storage globals, which would otherwise shadow jsdom's.
- Shared builders live in `tests/unit/fixtures.ts`: `makeVideo`, `makeChannel` and `daysAgo`.
- Mocks are restored automatically between tests: `restoreMocks`, `unstubGlobals` and `unstubEnvs`.
- For code that depends on the clock, use `vi.useFakeTimers()` and `vi.setSystemTime()`, then call `vi.useRealTimers()` in `afterEach`.

### What is covered

These baseline regression tests target the pure logic in `src/lib` that survives the relaunch:

| Area | File |
|---|---|
| Channel URL parsing, ISO durations, analytics generators (shorts breakdown, schedule, engagement, monetization, titles, tags, viral, health score, growth prediction, categories) | `youtube.test.ts` |
| Channel URL validation for the form | `validation.test.ts` |
| Video ID parsing, thumbnail URLs, image validation, safe zones, score colors | `thumbnail.test.ts` |
| CPM data, seasonality, revenue calculator, channel revenue analysis | `revenue.test.ts` |
| Ads: ROI estimator, budget planner, video promotion score, paid promotion detector | `ads-analyzer.test.ts` |
| Title generator: patterns, power words, templates, `scoreTitle` | `titleGenerator.test.ts` |
| Description analyzer: helpers, keywords, readability, SEO score, channel analysis | `descriptionAnalyzer.test.ts` |
| Comments: sentiment, enhanced analysis, spam, language detection, topics/questions | `comments.test.ts` |
| CSV downloads (BOM, quoting, locale headers, formula-injection guard via `toCsv`) and XLSX helpers (formula-injection guard, formatting) | `csv.test.ts`, `export-csv.test.ts`, `export-xlsx-utils.test.ts` |
| SEO metadata and JSON-LD | `seo.test.ts` |
| Color helpers, category benchmarks | `colors-benchmarks.test.ts` |
| Cookie consent storage | `cookies.test.ts` |
| `LanguageSwitcher` and `StatsCard` components | `components/layout.test.tsx` |

The suite does not test code that P2 deletes: Supabase, Ko-fi/premium, IndexNow and Adsterra. It also does not test the jsPDF/ExcelJS rendering pipelines, which only work in a real browser. All of these are excluded from coverage too.

## E2E smoke tests (Playwright)

- Config: `playwright.config.ts`. Specs: `tests/e2e/smoke.spec.ts`, `legal.spec.ts`, `privacy.spec.ts`, and since P7 `http.spec.ts` (security headers, root metadata routes, PWA icons, localized 404, server-rendered tool headings, locale-prefixed links), `a11y.spec.ts` (mobile drawer: inert when closed, dialog with focus trap and Escape; translated landmark names) and `export.spec.ts` (chart capture with oklab/oklch colors). The `consoleErrors` fixture is in `tests/e2e/fixtures.ts`.
- **No backend is needed.** The web server has no YouTube API key and no Firebase (no Supabase since P2).
- All third-party requests (analytics, ads, CDNs, YouTube images) are aborted, so the suite is hermetic.
- Each test fails on any console error or uncaught page error, except the known backend-related ones listed in `KNOWN_BACKEND_ERRORS`: failed loads, and the Vercel Analytics / Speed Insights scripts that only exist on Vercel (locally they are 404 HTML, which `nosniff` refuses to execute).
- Coverage: locale negotiation (`/` goes to `/es` or `/en` depending on `Accept-Language`, with `es` as the fallback), the home page in both locales, the tools index listing every tool, the thumbnail previewer page, the language switcher (desktop) and no horizontal overflow (desktop and mobile).
- Expected strings come from `src/messages/{es,en}.json`, so copy changes do not break the tests.

Server modes:

```bash
npm run test:e2e                             # next dev on :3100 (reuses a running server locally)
npm run build && E2E_SERVER=start npm run test:e2e   # production build via next start (what CI does)
E2E_BASE_URL=https://<preview>.vercel.app npm run test:e2e   # run against a deployed preview
E2E_PORT=3200 npm run test:e2e               # another port
E2E_DEBUG=1 npm run test:e2e                 # show the Next.js server logs
npx playwright show-report                   # open the last HTML report
```

## Auth tests (P3)

Unit tests (`npm test`, mocked firebase-admin):
- `tests/unit/server/auth/admin.test.ts`: credential branching (emulator, WIF on Vercel, service account, none), WIF audience / impersonation URL / subject token supplier, the `Credential` wrapper.
- `session.test.ts`: cookie parsing, claim mapping, revocation, the verification cache, fresh user records.
- `csrf.test.ts`: same-origin rules (Origin, forwarded host, `APP_URL`, `Sec-Fetch-Site`) and the double-submit token.
- `auth-routes.test.ts`: `/api/auth/csrf`, `/session` (cookie flags, stale sign-in, forged token), `/logout`, `/password-reset` (link rewritten to our handler, same answer for unknown emails, per-IP and per-address limits), `/verify-email`.
- `tests/unit/emails/auth-emails.test.ts` and `tests/unit/server/email-send.test.ts`: templates in es/en, HTML escaping, the Resend daily guard.

Emulator suites (no real project: they run with the `demo-creatix` project id through `scripts/emulators-exec.mjs`, which wraps `firebase emulators:exec --only auth,firestore` since P4):
- `npm run test:integration`: the route handlers with real emulator ID tokens and session cookies. Covers session creation, forged tokens and cookies, cross-origin POSTs, `/api/history` with missing/forged/valid cookies, logout revoking every session, reset codes (and none for unknown emails), the per-address limit, verification codes applied through the emulator, display name updates and account deletion (fresh token for the same uid only).
- `npm run test:e2e:auth`: Playwright starts `next dev` on :3200 with the client SDK pointed at the emulator. Journeys: register (password rules and terms) → verify email (code read from `/emulator/v1/projects/demo-creatix/oobCodes`) → profile → sign out everywhere → protected again → sign in back to `redirectTo`; wrong password; forgot password → reset link → sign in with the new password. Permissions: anonymous `/profile` redirect with a safe `redirectTo`, forged cookie on `/profile`, APIs with missing/forged cookies, cross-origin and token-less session POSTs.

Since P4 these suites also start the Firestore emulator, which needs Java 11+ (macOS: `brew install openjdk`; `scripts/emulators-exec.mjs` finds the keg-only formula). The `firebase` CLI is used from PATH, otherwise `npx firebase-tools@15`.

## Data and security tests (P4)

Unit tests (`npm test`, memory stores, mocked firebase-admin):
- `tests/unit/server/data-seams.test.ts`: memory stores (handle cache expiry and cacheable handles, usage counters and release, history without statistics and the 50-entry list, feedback, account data), usage periods and HMAC document ids (no raw IP, salt and kind in the hash), `USAGE_HASH_SECRET` required on Vercel.
- `tests/unit/server/data-factory.test.ts`: `isFirestoreConfigured`, `resolveDataBackend` (`DATA_BACKEND`, emulator, WIF, service account, Auth emulator only, nothing) and the lazy delegates.
- `tests/unit/server/api-data-routes.test.ts`: `/api/history` and `/api/feedback` through the real session seam. Permissions: no cookie -> 401, forged cookie -> 401, cross-origin -> 403 before any Firebase call, missing/wrong CSRF token -> 403, non-JSON -> 415, another user's entries unreachable (list, bookmark, delete, clear). Behaviour: no statistics on the wire, id validation, https-only thumbnails, 503 on store errors, mutations never use the verification cache, feedback rate limits (hourly and daily usage buckets) and the allowance given back on store errors.
- `tests/unit/server/auth/auth-routes.test.ts`: CSRF parity table (every state-changing route rejects cross-origin, non-JSON and token-less requests), CSRF cookie path `/`, session cache eviction on logout and `revokeCachedSessions`, password reset without a trusted IP (429), global reset cap counting real sends only (unknown addresses never use it), counters down (429), account deletion failing closed (`500 delete_failed`, Firebase user kept).
- `tests/unit/server/limits-and-url.test.ts`: `getClientIp` prefers `x-vercel-forwarded-for`, then `x-real-ip`, and ignores `X-Forwarded-For` and `cf-connecting-ip`.
- `tests/unit/server/email-send.test.ts`: notifications stop at their daily cap while auth emails keep the rest of the 90/day guard, warnings when a guard trips, no send when the counter is unavailable (P5 rebalanced the buckets, see below).

Firestore rules (`npm run test:rules`): `scripts/emulators-exec.mjs firestore "vitest run --config vitest.rules.config.mts"`. `tests/rules/firestore.rules.test.ts` seeds every path the app uses (`channelHandleCache`, `usage`, `users/{uid}`, `users/{uid}/history`, `feedback`, `reports/{uid}` and a subcollection, an unknown collection) and asserts that an anonymous visitor, the signed-in owner and another signed-in user all fail to get, create, update, delete, list, add and run collection group queries (126 assertions since P5, which adds `reports/{uid}/channels` and the `channels` collection group). A rule that grants any client access makes it fail.

Integration (`npm run test:integration`, Auth + Firestore emulators):
- `tests/integration/firestore-stores.test.ts`: the Firestore stores themselves. Handle cache layout and 30-day read expiry, usage transactions under concurrency (8 parallel calls, limit 5 -> exactly 5 allowed), hashed ids and `expiresAt`, release, buckets/subjects/days kept apart and shared between store instances, history layout without statistics, bookmarks, 50-entry lists, trimming beyond the cap (composite index), `clear`, feedback documents without empty fields, and account deletion of `users/{uid}`, `reports/{uid}` (with subcollections) and the user's feedback only.
- `tests/integration/data-routes.test.ts`: the routes with real session cookies and real documents: history CRUD, cross-user isolation, missing/forged/cross-origin requests write nothing, feedback documents and hashed usage ids with no raw IP anywhere, the hourly feedback limit, and account deletion removing every user path before the Firebase user.

E2E (`npm run test:e2e:auth`, Auth + Firestore emulators): Playwright also starts `tests/e2e-auth/youtube-fixture.mjs`, a stand-in for the YouTube Data API that the server reaches through `YOUTUBE_API_BASE_URL`. `tests/e2e-auth/data.spec.ts`: a signed-in user analyzes `@CreatixFixture` -> the entry is in `users/{uid}/history` (identity only) and the handle in `channelHandleCache` -> bookmark from the banner -> the recent searches list shows it -> delete from the history modal -> gone from Firestore and the API. Then the daily limit: the usage document for the uid is set to 25 in the emulator and the next analysis answers 429 and shows the localized limit message. Finally, history and feedback mutations without the CSRF token or from another origin are rejected. The config sends `x-real-ip` on every request, standing in for the Vercel edge.

## Reports, crons and hardening tests (P5)

Unit tests (`npm test`, memory stores, mocked firebase-admin and YouTube):
- `tests/unit/server/reports/logic.test.ts`: scheduling math (first send the next UTC day, weekly +7 days, monthly +1 calendar month clamped to short months and leap years, deferral to the next day), budget allocation (report bucket vs daily and monthly guards, auth keeps at least 50), the 30-day snapshot rule (deltas up to 30 days, none after, hidden subscribers), unsubscribe token format, SHA-256 hashing and hash history, channel input parsing.
- `tests/unit/emails/report-email.test.ts`: report template in es/en (numbers, deltas, retention note, first report, hidden subscribers, top videos, unsubscribe and manage links, escaping) and the unsubscribe page states.
- `tests/unit/server/reports/cron.test.ts`: the report job with injected YouTube, owner lookup and mailer: sends with `List-Unsubscribe`/`List-Unsubscribe-Post` and an idempotency key, stores one snapshot and the next date, defers what is over the budget, no API calls without budget, stops on a quota refusal mid-run, definite vs uncertain failures, unverified owners, orphan removal, vanished channels, YouTube down, deltas only with a snapshot at most 30 days old, a claimed subscription is not sent twice.
- `tests/unit/server/reports/routes.test.ts`: `/api/reports` (401 without a session, CSRF 403/415, add/list/update/remove, another user's subscriptions unreachable, verified email required, 3 per user, one per channel, input validation, unknown channel), `/api/reports/unsubscribe` (GET changes nothing, POST one-click without login or CSRF, single use, malformed and unknown tokens), cron routes (401 without or with a wrong secret, 503 without `CRON_SECRET`, 200 with it, constant-time comparison).
- `tests/unit/server/usage-fail-closed.test.ts`: YouTube limits answer 503 `service_unavailable` on Vercel, in production and with Firestore when the usage store fails (`DataBackendMisconfiguredError` included), fail open only in local development on the memory store, and the SSE analyzer returns the 503 before streaming.
- `tests/unit/server/auth/auth-routes.test.ts`: password reset lookup ceiling (2,000/day) checked before `generatePasswordResetLink`, a /64 cannot rotate IPv6 addresses, 200 unknown-address lookups do not block a real account, units kept when the send threw or timed out and released on a Resend error response.
- `tests/unit/server/email-send.test.ts`: report and monthly buckets, headers and idempotency key passed to Resend, units kept after a thrown or uncertain send, sender and recipient parsing (wrapping quotes, malformed values).

Integration (`npm run test:integration`): `tests/integration/reports.test.ts` against the Auth and Firestore emulators with a local YouTube stub (`YOUTUBE_API_BASE_URL`): document layout of `reports/{uid}/channels/{channelId}`, user isolation and the verified email requirement on real session cookies, account deletion removing `reports/{uid}` with its channels, due selection on the `channels` collection group (oldest first, not-due untouched) and deferral over the budget, single claim, cron route auth, one-click unsubscribe by token hash (no raw token stored), cleanup deleting only expired `usage`/`channelHandleCache` docs and clearing snapshots older than 30 days, bounded batches, cleanup route auth.

E2E (`npm run test:e2e:auth`): `tests/e2e-auth/reports.spec.ts`: a verified user opens Profile -> Reports, adds `@CreatixFixture` (monthly), sees it listed and in Firestore, reloads, removes it; an unverified user sees the verification notice with the form disabled; the unsubscribe link opens a confirmation page without login, the confirm button deletes the subscription and the link is single use.

## CI

`.github/workflows/ci.yml` runs on pushes and PRs to `main` and `relaunch`:

- `lint`, `i18n-check`, `typecheck`
- `unit-tests`: a matrix on Node 22 and 24 that runs `npm run test:coverage`. The coverage report is uploaded from the Node 22 run.
- `build`
- `e2e`: builds with the placeholder env and runs the Playwright smoke suite with `E2E_SERVER=start`. The report is uploaded on failure.
- `auth-emulator` ("Firebase emulators"): installs `firebase-tools` and Java (Firestore emulator), then runs `npm run test:rules`, `npm run test:integration` and `npm run test:e2e:auth`.

If GitHub Actions is unavailable (for example, a billing block), run the local gates before merging and paste the output as PR evidence:

```bash
npm run lint && npm run typecheck && npm test && npm run test:rules && npm run i18n:check && npm run build
npm run test:e2e
npm run test:integration && npm run test:e2e:auth
```
