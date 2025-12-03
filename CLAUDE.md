# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

YouTube Analytics Profiles is a Next.js 16 web application that provides analytics for YouTube channels. Users can enter a YouTube channel URL and view comprehensive statistics including video counts, views, duration metrics, and temporal breakdowns. Includes premium tiers via Ko-fi donations.

## Development Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
npm run tunnel   # Cloudflare tunnel to expose localhost (requires cloudflared)
```

## Architecture

### Tech Stack
- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4
- **Auth**: Supabase Auth (email/password + Google OAuth)
- **Database**: Supabase
- **Charts**: Recharts
- **i18n**: next-intl (locales: es, en)
- **Animations**: Framer Motion
- **Export**: jspdf, papaparse

### Internationalization (i18n)

- Routes prefixed with locale: `/es/`, `/en/`
- Default locale: `es`
- Translation files: `src/messages/{locale}.json`
- Routing config: `src/i18n/routing.ts`
- Use `useTranslations()` hook in components

### Key Directories

- `src/app/[locale]/` - Localized pages (home, auth, profile, etc.)
- `src/app/api/` - API routes (youtube, webhooks)
- `src/components/` - React components
- `src/hooks/` - Custom React hooks
- `src/lib/` - Utilities and client libraries
- `src/messages/` - i18n translation files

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

### Environment Variables

```
# Required
YOUTUBE_API_KEY=                  # YouTube Data API v3 key
NEXT_PUBLIC_SUPABASE_URL=         # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=    # Supabase anonymous key

# For Ko-fi webhooks
KOFI_VERIFICATION_TOKEN=          # Ko-fi webhook verification token
SUPABASE_SERVICE_ROLE_KEY=        # Supabase service role key (admin operations)
```

### Path Aliases

`@/*` maps to `./src/*` (configured in tsconfig.json)

## Legacy Directory

The `legacy/` folder contains a standalone Python script for parsing downloaded YouTube HTML pages. This was the original implementation before the Next.js app.
