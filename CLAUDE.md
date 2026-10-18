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
npm run test:integration # Auth API routes vs the Firebase Auth emulator
npm run test:e2e:auth    # Playwright auth journeys vs the Auth emulator
npm run test:rules # Firestore security rules tests (emulator)
npm run i18n:check # es/en translation parity
npm run audit      # npm audit (high+)
```

## Post-Change Verification

Before committing, all of these must pass:

```bash
npm run lint && npm run typecheck && npm test && npm run i18n:check && npm run build
```

Run `npm run test:e2e` when pages, routing or i18n change, and `npm run test:integration && npm run test:e2e:auth` when auth changes (they start the Auth emulator themselves; no real project).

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

- `src/server/auth/session.ts` → `getCurrentUser(request?)` / `getCurrentUserFresh(request?)` (server). Verifies the httpOnly `__session` Firebase session cookie with `verifySessionCookie(cookie, true)` (60 s in-memory cache per cookie) and maps it to `AppUser`. Route handlers pass the `Request` (or headers); server components omit it (reads `next/headers`). Requests without the cookie never load firebase-admin.
- `src/server/firebase/admin.ts` → `getAdminApp()` / `getAdminAuth()`: firebase-admin initialized once, from the Auth emulator, Vercel WIF (OIDC → service account impersonation) or a service account key. P4 reuses it for Firestore. Server only.
- `src/server/auth/csrf.ts` → `checkCsrf(request)`: same-origin check + double-submit token (`GET /api/auth/csrf`, header `x-csrf-token`). Every state-changing `/api/auth/*` route calls it.
- `src/contexts/AuthContext.tsx` → `AuthProvider` / `useAuth()` (client): `{ user, loading, signOut, signInWithPassword, signInWithGoogle, signUpWithPassword, sendPasswordReset, confirmPasswordReset, verifyPasswordResetCode, applyActionCode, resendVerification, refreshUser, updateDisplayName, deleteAccount }`. Firebase web SDK (`src/lib/firebase/client.ts`, in-memory persistence) signs in, the ID token is exchanged at `POST /api/auth/session` for the cookie, then the client SDK signs out. `AUTH_ENABLED` is `true`.
- Auth emails go through Resend, not Firebase templates: `src/emails/auth.ts` (copy under `emails` in the messages files), `src/server/email/send.ts` (daily guard below the free quota), links point to `/{locale}/auth/action`.
- `src/server/data/` (interfaces + in-memory implementations marked `TODO(P4)`; Firestore replaces them):
  - `handleCache` – channel @handle → channel id (saves `search.list` quota)
  - `usage` – `checkAndIncrement(subject, limit, bucket)` daily counters by IP, uid, email hash or a global key (buckets: `analysis`, `api`, `passwordReset`, `verifyEmail`, `email`)
  - `history` – per-user search history and bookmarks
  - `feedback` – feedback records + rolling hourly/daily rate limit
- `src/types/auth.ts` → `AppUser { uid, email, displayName, photoURL, emailVerified, providerIds? }`.

Auth flow, cookies, WIF and emulator usage: `docs/relaunch/INFRA.md` ("Auth (P3)").

### Limits and config

- `src/config/limits.ts` – every usage limit in one place (anonymous 5 analyses/day by IP, signed-in 25/day by uid, feedback limits, compare limits).
- Auth email limits live there too: password reset 5/day per IP and 3/day per address, verification 5/day per uid, and `EMAIL_DAILY_SEND_LIMIT` (90/day) under the Resend free quota.
- `src/lib/app-url.ts` – `getAppUrl()` reads `APP_URL` (server) and falls back to `https://creatix-yt.maecly.com`. Use it for canonical URLs, sitemap, robots and emails; never hardcode domains.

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
- `src/app/api/` – API routes (`youtube/*`, `history`, `feedback`, `auth/*`)
- `src/server/` – server-only seams and helpers (`auth`, `firebase`, `email`, `data`, `youtube`, `request`)
- `src/emails/` – email templates (es/en)
- `src/components/` – React components by feature
- `src/hooks/` – custom hooks (`useYouTubeAnalysis`, `useSearchHistory`, ...)
- `src/lib/` – pure logic, exports and utilities
- `tests/unit/`, `tests/e2e/` – Vitest and Playwright suites; `tests/integration/`, `tests/e2e-auth/` – Auth emulator suites

### Data Flow (channel analyzer)

1. The user submits a channel URL.
2. `POST /api/youtube` checks the daily limit through the `usage` seam, then streams Server-Sent Events:
   - resolves the channel id (`resolveChannelIdByHandle` → `handleCache` seam)
   - paginates the uploads playlist with the YouTube Data API v3
   - returns `generateAnalytics()` from `src/lib/youtube.ts`
3. Signed-in users get the channel saved through `/api/history` (history seam).

### Environment Variables

See `.env.example`. Required for local work: `YOUTUBE_API_KEY`. Optional: `APP_URL`, Firebase web/admin config, emulator hosts (`FIREBASE_AUTH_EMULATOR_HOST`, `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST`), `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_EMAIL`, `CRON_SECRET`. `.env*` files are gitignored; never commit or print secret values.

### Path Aliases

`@/*` maps to `./src/*` (tsconfig.json)

### Privacy

- Cookie consent with granular options (essential, functional, analytics); no ad cookies.
- Statistics of third-party channels must not be kept for more than 30 days (YouTube API policy).
- Revenue and monetization figures are estimates and must be labelled as "not YouTube data".

## Legacy Directory

The `legacy/` folder contains a standalone Python script for parsing downloaded YouTube HTML pages. This was the original implementation before the Next.js app.
