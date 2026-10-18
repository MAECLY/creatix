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
npm run test:rules # Firestore security rules tests (emulator)
npm run i18n:check # es/en translation parity
npm run audit      # npm audit (high+)
```

## Post-Change Verification

Before committing, all of these must pass:

```bash
npm run lint && npm run typecheck && npm test && npm run i18n:check && npm run build
```

Run `npm run test:e2e` when pages, routing or i18n change.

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

- `src/server/auth/session.ts` → `getCurrentUser(): Promise<AppUser | null>` (server). Returns `null` until P3 verifies the Firebase session cookie.
- `src/contexts/AuthContext.tsx` → `AuthProvider` / `useAuth()` (client): `{ user, loading, signOut, signInWithPassword, signInWithGoogle, signUpWithPassword, sendPasswordReset, confirmPasswordReset }`. Actions throw `AuthUnavailableError` until P3. `AUTH_ENABLED` is the single flag that switches the auth screens from "coming soon" to working forms.
- `src/server/data/` (interfaces + in-memory implementations marked `TODO(P4)`; Firestore replaces them):
  - `handleCache` – channel @handle → channel id (saves `search.list` quota)
  - `usage` – `checkAndIncrement(subject, limit)` daily counters by IP or uid
  - `history` – per-user search history and bookmarks
  - `feedback` – feedback records + rolling hourly/daily rate limit
- `src/types/auth.ts` → `AppUser { uid, email, displayName, photoURL, emailVerified }`.

### Limits and config

- `src/config/limits.ts` – every usage limit in one place (anonymous 5 analyses/day by IP, signed-in 25/day by uid, feedback limits, compare limits).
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
- `src/app/api/` – API routes (`youtube/*`, `history`, `feedback`)
- `src/server/` – server-only seams and helpers (`auth`, `data`, `youtube`, `request`)
- `src/components/` – React components by feature
- `src/hooks/` – custom hooks (`useYouTubeAnalysis`, `useSearchHistory`, ...)
- `src/lib/` – pure logic, exports and utilities
- `tests/unit/`, `tests/e2e/` – Vitest and Playwright suites

### Data Flow (channel analyzer)

1. The user submits a channel URL.
2. `POST /api/youtube` checks the daily limit through the `usage` seam, then streams Server-Sent Events:
   - resolves the channel id (`resolveChannelIdByHandle` → `handleCache` seam)
   - paginates the uploads playlist with the YouTube Data API v3
   - returns `generateAnalytics()` from `src/lib/youtube.ts`
3. Signed-in users get the channel saved through `/api/history` (history seam).

### Environment Variables

See `.env.example`. Required for local work: `YOUTUBE_API_KEY`. Optional: `APP_URL`, Firebase web/admin config (P3/P4), `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_EMAIL`, `CRON_SECRET`. `.env*` files are gitignored; never commit or print secret values.

### Path Aliases

`@/*` maps to `./src/*` (tsconfig.json)

### Privacy

- Only essential storage: no analytics, tag manager or ad cookies (Vercel Web Analytics and Speed Insights are cookieless). The cookie banner is an informational notice (`src/lib/cookies.ts`). Any new optional cookie must be opt-in before it is set and listed in the cookie policy.
- Statistics of third-party channels must not be kept for more than 30 days (YouTube API policy).
- Revenue and monetization figures are estimates and must be labelled as "not YouTube data".

## Legacy Directory

The `legacy/` folder contains a standalone Python script for parsing downloaded YouTube HTML pages. This was the original implementation before the Next.js app.
