# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Creatix YT is a Next.js 16 web application with smart creator tools for YouTube: channel analyzer (SSE), channel comparison, tags extractor, title generator, description and comments analyzers, thumbnail previewer, trending thumbnails, revenue calculator (labelled as an estimate) and ads analyzer.

The app is being relaunched as a **100% free, open-source (AGPL-3.0)** project: every tool and export (PDF, XLSX, CSV, TXT) is available to everyone, with no paid tiers and no ads. The relaunch plan, scope and phase status live in `docs/relaunch/TRACKER.md` (infra details in `docs/relaunch/INFRA.md`, test strategy in `docs/relaunch/TESTING.md`).

## Development Commands

```bash
npm run dev        # Start development server (Turbopack)
npm run build      # Production build (needs no backend credentials)
npm run start      # Start production server
npm run lint       # ESLint
npm run typecheck  # TypeScript type checking
npm test           # Vitest unit tests
npm run test:e2e   # Playwright smoke tests (no backend required)
npm run test:integration # Auth + data routes and Firestore stores vs the Auth/Firestore emulators
npm run test:e2e:auth    # Playwright auth + data journeys vs the emulators (YouTube fixture server)
npm run test:rules # Firestore rules tests: clients denied everywhere (Firestore emulator, Java)
npm run i18n:check # es/en translation parity
npm run audit      # npm audit of production deps (high+); dev-only advisories are tracked in TRACKER.md
```

## Post-Change Verification

Before committing, all of these must pass:

```bash
npm run lint && npm run typecheck && npm test && npm run i18n:check && npm run build
```

Run `npm run test:e2e` when pages, routing or i18n change, and `npm run test:rules && npm run test:integration && npm run test:e2e:auth` when auth, data or rules change (they start the Auth and Firestore emulators themselves with the `demo-creatix` project; the Firestore emulator needs Java, `brew install openjdk`).

## Architecture

### Tech Stack
- **Framework**: Next.js 16 (App Router, Turbopack), deployed on **Vercel**
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4
- **Auth**: Firebase Auth (P3, Spark plan: email/password + Google)
- **Database**: Firestore (P4, Spark plan, never Blaze / Cloud Functions)
- **Email**: Resend (free plan, sender `creatix@maecly.com`)
- **i18n**: next-intl (locales: es, en)
- **Charts / animations**: Recharts, Framer Motion
- **Export**: jspdf + jspdf-autotable, exceljs, papaparse

### Seams (auth and data)

No route, page or hook talks to a storage or auth SDK directly. They go through seams that later phases implement:

- `src/server/auth/session.ts` → `getCurrentUser(request?)` / `getCurrentUserFresh(request?)` (server). Verifies the httpOnly `__session` Firebase session cookie with `verifySessionCookie(cookie, true)` and maps it to `AppUser`. Reads use a 60 s per-instance cache; mutating requests (non-GET `Request`) always skip it, and `revokeCachedSessions(uid)` (logout, delete) evicts the uid. Route handlers pass the `Request` (or headers); server components omit it (reads `next/headers`). Requests without the cookie never load firebase-admin.
- `src/server/firebase/admin.ts` → `getAdminApp()` / `getAdminAuth()` / `getAdminFirestore()`: firebase-admin initialized once, from the emulators, Vercel WIF (OIDC → service account impersonation) or a service account key. Server only. `src/server/firebase/env.ts` has the env checks (`isAdminConfigured`, `isFirestoreConfigured`) without importing the SDK.
- `src/server/auth/csrf.ts` → `checkCsrf(request)`: same origin (403), `Content-Type: application/json` (415) and double-submit token (`GET /api/auth/csrf`, cookie path `/`, header `x-csrf-token`, 403). Every state-changing route calls it (`/api/auth/*`, `/api/history` POST/PATCH/DELETE, `/api/feedback` POST, `/api/reports` POST/PATCH/DELETE); the client uses `csrfFetch` / `authPost` from `src/lib/auth/api.ts`.
- `src/server/request.ts` → `getClientIp(headers)`: `x-vercel-forwarded-for`, then `x-real-ip` (set by Vercel). Never the leftmost `X-Forwarded-For`. `null` off Vercel. Normalized by `rateLimitIpKey`: IPv6 counted per /64, IPv4-mapped IPv6 as IPv4.
- YouTube JSON routes (`/api/youtube/*` except the SSE analyzer) are all wrapped in `withDailyLimit('api', …)` and use `src/server/youtube/routeErrors.ts`: bad bodies answer 400 `invalid_body`, upstream failures 502 `youtube_unavailable` (the real message is only logged).
- Security headers for every response live in `src/config/security-headers.ts` (applied in `next.config.ts`): no framing, `nosniff`, referrer and permissions policies.
- `src/contexts/AuthContext.tsx` → `AuthProvider` / `useAuth()` (client): `{ user, loading, signOut, signInWithPassword, signInWithGoogle, signUpWithPassword, sendPasswordReset, confirmPasswordReset, verifyPasswordResetCode, applyActionCode, resendVerification, refreshUser, updateDisplayName, deleteAccount }`. Firebase web SDK (`src/lib/firebase/client.ts`, in-memory persistence) signs in, the ID token is exchanged at `POST /api/auth/session` for the cookie, then the client SDK signs out. `AUTH_ENABLED` is `true`.
- Emails go through Resend, not Firebase templates: `src/emails/auth.ts` and `src/emails/report.ts` (copy under `emails` in the messages files), `src/server/email/send.ts` (`sendEmail(message, kind)`: global guard of 90/day and 2,800/month, `notification` emails capped at 10/day and `report` emails at 30/day, so auth always keeps at least 50; units are released only on a definite non-delivery), auth links point to `/{locale}/auth/action`.
- `src/server/data/` (interfaces + memory implementations; Firestore implementations in `src/server/data/firestore/`). `index.ts` exports lazy delegates and picks the backend on first use: `DATA_BACKEND=memory|firestore`, else Firestore when `FIRESTORE_EMULATOR_HOST` is set or real admin credentials exist (WIF / service account), else memory (local dev without credentials, unit tests). All Firestore access is server side; `firestore.rules` deny every client.
  - `handleCache` – `channelHandleCache/{handleLower}` `{channelId, updatedAt, expiresAt}`, 30-day expiry checked on read
  - `usage` – `checkAndIncrement(subject, limit, bucket)` / `release` / `peek` in `usage/{bucket}_{kind}_{hmac}_{yyyymmdd}` (transaction + increment; subject HMAC-SHA256 with `USAGE_HASH_SECRET`, never a raw IP). Buckets: `analysis`, `api`, `passwordReset`, `verifyEmail`, `email`, `emailNotification`, `emailReport`, `emailMonth` (monthly), `feedback`, `feedbackHour` (hourly). The YouTube limits (`src/server/usageLimit.ts`) fail closed with 503 `service_unavailable` when the store fails, except in local development on the memory store
  - `history` – `users/{uid}/history/{channelId}` `{channelId, title, thumbnail, searchUrl, bookmarked, lastSearchedAt}`; no channel statistics; lists capped at 50
  - `feedback` – `feedback/{autoId}`, write only (rate limit lives in the route via usage buckets)
  - `reports` – `reports/{uid}/channels/{channelId}` `{channelId, title, frequency, locale, nextSendAt, lastSentAt, createdAt, snapshot, unsubscribeTokenHashes}`: at most 3 per user, ONE previous stats snapshot never used or kept past 30 days, only hashes of unsubscribe tokens; the cron queries the `channels` collection group
  - `maintenance` – `deleteExpired('usage' | 'channelHandleCache', now, batchSize, maxBatches)`
  - `accountData` – `deleteUserData(uid)`: `users/{uid}` (recursive), `reports/{uid}` (recursive), the user's feedback; throws so account deletion fails closed
- Firestore TTL policies need billing (not on Spark): expiry is enforced on read and the daily cleanup cron deletes expired docs.
- Scheduled reports (P5): `src/server/reports/` (scheduling, snapshot rule, tokens, budget, `cron.ts`, `cleanup.ts`), `/api/reports` (profile UI at `/profile/reports`, CSRF, verified email), `/api/reports/unsubscribe` (no login: GET confirms, POST deletes; RFC 8058 one-click), and the Vercel Cron routes `/api/cron/reports` and `/api/cron/cleanup` (`vercel.json`, `Authorization: Bearer ${CRON_SECRET}` checked by `src/server/cron.ts`). Details in `docs/relaunch/INFRA.md` ("Reports and crons (P5)").
- `src/types/auth.ts` → `AppUser { uid, email, displayName, photoURL, emailVerified, providerIds? }`.

Auth flow, cookies, WIF and emulator usage: `docs/relaunch/INFRA.md` ("Auth (P3)").

### Limits and config

- `src/config/limits.ts` – every usage limit in one place (anonymous 5 analyses/day by IP, signed-in 25/day by uid, feedback limits, compare limits).
- Email limits live there too: password reset 5/day per IP, 3/day per address, 40 sends/day and 2,000 account lookups/day globally (IPv6 clients counted per /64), verification 5/day per uid, `EMAIL_DAILY_SEND_LIMIT` (90/day) and `EMAIL_MONTHLY_SEND_LIMIT` (2,800) under the Resend free quota, `EMAIL_NOTIFICATION_DAILY_LIMIT` (10/day), `EMAIL_REPORT_DAILY_LIMIT` (30/day) and the derived `EMAIL_AUTH_RESERVED_DAILY` (50). Reports: `REPORTS_MAX_SUBSCRIPTIONS` (3); cleanup: `CLEANUP_BATCH_SIZE` (500) x `CLEANUP_MAX_BATCHES` (10). History: `HISTORY_MAX_ENTRIES` (100) and `HISTORY_LIST_LIMIT` (50).
- `src/lib/app-url.ts` – `getAppUrl()` reads `APP_URL` (server) and falls back to `https://creatix-yt.maecly.com`. Use it for canonical URLs, sitemap, robots and emails; never hardcode domains.
- `src/config/site.ts` – `SOURCE_REPO_URL` (linked from the footer and `/open-source`, required by AGPL-3.0 §13), licence/trademark/contributing URLs, owner and `CONTACT_EMAIL`, and `LEGAL_LAST_UPDATED` (bump it when the privacy, terms or cookie pages change).

### Licence and notices

- Creatix is `AGPL-3.0-only` (`LICENSE`). The name, wordmark and logo are protected by the section 7(e) term in `TRADEMARKS.md`; contributions go under `CLA.md`.
- `THIRD-PARTY-NOTICES.md` is generated from production dependencies in `package-lock.json` by `npm run notices` (`scripts/notices.mjs`). Rerun it after changing dependencies; `npm run notices:check` (run in CI) fails when it is stale or a licence is not AGPL-compatible.
- No SPDX headers in source files (same convention as the other MAECLY repositories).
- Legal pages (`/privacy`, `/terms`, `/cookies`) render through `src/components/legal/LegalPage.tsx`. Keep them in sync with what the app really does (providers, cookies, retention) and keep the YouTube ToS and Google Privacy Policy links.

### Static data

- `src/data/faqs.ts` – FAQ entries (es/en) rendered by `/faq` and the home FAQ.
- `src/data/thumbnailDevices.ts` – devices for the thumbnail previewer.

### Internationalization (i18n)

- Routes prefixed with locale: `/es/`, `/en/` (default `es`)
- Translation files: `src/messages/{locale}.json`; routing: `src/i18n/routing.ts`
- `useTranslations()` in client components, `getTranslations()` in server components
- Keep `npm run i18n:check` green (same keys in both files)

### Key Directories

- `src/app/[locale]/` – localized pages (home, tools, compare, faq, open-source, auth, profile, legal)
- `src/app/api/` – API routes (`youtube/*`, `history`, `feedback`, `auth/*`, `reports`, `reports/unsubscribe`, `cron/*`)
- `src/server/` – server-only seams and helpers (`auth`, `firebase`, `email`, `data`, `reports`, `youtube`, `request`, `cron`)
- `src/emails/` – email templates (es/en)
- `src/components/` – React components by feature
- `src/hooks/` – custom hooks (`useYouTubeAnalysis`, `useSearchHistory`, ...)
- `src/lib/` – pure logic, exports and utilities
- `tests/unit/`, `tests/e2e/` – Vitest and Playwright suites; `tests/integration/`, `tests/e2e-auth/` – Auth + Firestore emulator suites (`tests/e2e-auth/youtube-fixture.mjs` stands in for the YouTube API); `tests/rules/` – Firestore rules tests

### Data Flow (channel analyzer)

1. The user submits a channel URL.
2. `POST /api/youtube` checks the daily limit through the `usage` seam, then streams Server-Sent Events:
   - resolves the channel id (`resolveChannelIdByHandle` → `handleCache` seam)
   - paginates the uploads playlist with the YouTube Data API v3
   - returns `generateAnalytics()` from `src/lib/youtube.ts`
3. Signed-in users get the channel saved through `/api/history` (history seam). A signed-in user over the daily limit gets `429 daily_limit_reached` and the localized `errors.dailyLimitReached` message.

### Environment Variables

See `.env.example`. Required for local work: `YOUTUBE_API_KEY`. Optional: `APP_URL`, Firebase web/admin config, emulator hosts (`FIREBASE_AUTH_EMULATOR_HOST`, `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST`, `FIRESTORE_EMULATOR_HOST`), `DATA_BACKEND`, `USAGE_HASH_SECRET` (required on Vercel), `YOUTUBE_API_BASE_URL` (tests only), `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (exactly `Name <address>`, validated), `ADMIN_EMAIL`, `CRON_SECRET` (cron routes refuse to run without it). `.env*` files are gitignored; never commit or print secret values.

### Path Aliases

`@/*` maps to `./src/*` (tsconfig.json)

### Privacy

- Only essential storage: no analytics, tag manager or ad cookies (Vercel Web Analytics and Speed Insights are cookieless). The cookie banner is an informational notice (`src/lib/cookies.ts`). Any new optional cookie must be opt-in before it is set and listed in the cookie policy.
- Statistics of third-party channels must not be kept for more than 30 days (YouTube API policy). History stores no statistics at all; the handle cache keeps only handle → id for at most 30 days; report subscriptions keep one statistics snapshot per channel, never used or kept past 30 days (the cleanup cron clears older ones).
- Rate-limit counters never store raw IPs (HMAC with `USAGE_HASH_SECRET`); feedback stores no IP.
- Revenue and monetization figures are estimates and must be labelled as "not YouTube data".

## Legacy Directory

The `legacy/` folder contains a standalone Python script for parsing downloaded YouTube HTML pages. This was the original implementation before the Next.js app.
