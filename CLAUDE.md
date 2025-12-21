# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Creatix YT is a Next.js 16 web application that provides smart creator tools for YouTube. It offers a comprehensive suite of analytics and optimization tools including channel analyzer, thumbnail previewer, title generator, tags extractor, comments analyzer, revenue calculator, and more. Includes premium tiers via Ko-fi donations.

## Development Commands

```bash
npm run dev       # Start development server (Turbopack)
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
npm run typecheck # TypeScript type checking
npm run tunnel    # Cloudflare tunnel to expose localhost (requires cloudflared)
```

## Post-Change Verification

**IMPORTANT:** After making any code changes, always run the following checks before committing:

```bash
npm run lint      # Check for ESLint errors/warnings
npm run typecheck # Verify TypeScript types
npm run build     # Ensure production build succeeds
npm run audit     # Check for security vulnerabilities
```

All checks must pass before pushing changes. The CI pipeline will also run these automatically on PRs.

## Architecture

### Tech Stack
- **Framework**: Next.js 16 with App Router + Turbopack
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4
- **Auth**: Supabase Auth (email/password + Google OAuth)
- **Database**: Supabase (PostgreSQL)
- **Charts**: Recharts
- **i18n**: next-intl (locales: es, en)
- **Animations**: Framer Motion
- **Email**: Resend (transactional emails)
- **Export**: jspdf, papaparse

### Internationalization (i18n)

- Routes prefixed with locale: `/es/`, `/en/`
- Default locale: `es`
- Translation files: `src/messages/{locale}.json`
- Routing config: `src/i18n/routing.ts`
- Use `useTranslations()` hook in client components
- Use `getTranslations()` in server components

### Component Structure

```
src/components/
├── shared/
│   ├── layout/      # Header, Footer, Logo, LanguageSwitcher
│   ├── premium/     # PremiumGate, KofiWidget
│   ├── cookies/     # CookieBanner, CookieSettings
│   └── modals/      # RegistrationPromptModal
├── home/
│   ├── analytics/   # Charts, VideoTable, TopVideos, StatCard
│   └── history/     # SearchHistoryDropdown, SearchHistoryModal
├── support/         # PricingCard, FAQSection
├── auth/            # Auth-related components
└── ads/             # AdsterraBanner, AdsterraNative
```

### Key Directories

- `src/app/[locale]/` - Localized pages (home, auth, profile, support, etc.)
- `src/app/api/` - API routes (youtube, webhooks, verify-secondary-email)
- `src/components/` - React components (organized by feature/page)
- `src/hooks/` - Custom React hooks
- `src/lib/` - Utilities and client libraries
- `src/messages/` - i18n translation files (es.json, en.json)
- `supabase/migrations/` - Database migrations

### Custom Hooks

- `useYouTubeAnalysis` - Channel analysis with SSE progress streaming
- `useSearchHistory` - Search history management (authenticated users)
- `usePremium` - User premium status and tier features

### Data Flow

1. User submits YouTube channel URL on the home page
2. `POST /api/youtube` processes via Server-Sent Events (SSE):
   - Extracts channel identifier (ID, handle, or username)
   - Resolves channel ID using YouTube Data API v3
   - Paginates through videos using `playlistItems` API
   - Streams progress updates to frontend
   - Returns analytics with `generateAnalytics()` from `src/lib/youtube.ts`
3. Frontend displays results in tabbed interface (Overview, Monthly, Yearly, Top Videos, All Videos)

### Premium System (Ko-fi)

- Webhook endpoint: `/api/webhooks/kofi`
- Tiers: free, supporter ($3+), pro ($10+), vip ($25+)
- Configuration: `src/lib/kofi.ts`
- Features per tier: analysis limits, CSV/PDF export, channel comparison
- Secondary email linking for donation verification

### Database Tables (Supabase)

- `profiles` - User profiles with secondary email support
- `donations` - Ko-fi donation records
- `user_premium` - Premium status and tier tracking
- `analysis_usage` - Rate limiting (IP addresses anonymized after 30 days)
- `search_history` - User search history
- `channel_handle_cache` - Cached channel handle → ID mappings
- `privacy_cleanup_log` - GDPR compliance audit log

### Environment Variables

```
# Required
YOUTUBE_API_KEY=                  # YouTube Data API v3 key
NEXT_PUBLIC_SUPABASE_URL=         # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=    # Supabase anonymous key

# For Ko-fi webhooks and admin operations
KOFI_VERIFICATION_TOKEN=          # Ko-fi webhook verification token
SUPABASE_SERVICE_ROLE_KEY=        # Supabase service role key

# For transactional emails
RESEND_API_KEY=                   # Resend API key
```

### Path Aliases

`@/*` maps to `./src/*` (configured in tsconfig.json)

### Privacy Compliance

The app is GDPR, CCPA, and PIPEDA compliant:
- Cookie consent with granular options (essential, functional, analytics, advertising)
- IP address anonymization after 30 days (`cleanup_old_ip_addresses()` SQL function)
- "Do Not Sell" link for CCPA compliance
- Data retention policies documented in Privacy Policy

## Legacy Directory

The `legacy/` folder contains a standalone Python script for parsing downloaded YouTube HTML pages. This was the original implementation before the Next.js app.
