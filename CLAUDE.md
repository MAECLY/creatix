# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

YouTube Analytics Profiles is a Next.js 16 web application that provides analytics for YouTube channels. Users can enter a YouTube channel URL and view comprehensive statistics including video counts, views, duration metrics, and temporal breakdowns.

## Development Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Architecture

### Tech Stack
- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4
- **Auth**: Supabase Auth (email/password + Google OAuth)
- **Charts**: Recharts
- **Database**: Supabase

### Key Directories

- `src/app/` - Next.js App Router pages and API routes
- `src/components/` - React components (Charts, Tables, Auth components)
- `src/lib/` - Utilities and client libraries
  - `youtube.ts` - YouTube data types and analytics computation functions
  - `supabase/` - Supabase client setup (client.ts for browser, server.ts for server components, middleware.ts for session handling)

### Data Flow

1. User submits YouTube channel URL on the home page
2. `POST /api/youtube` route processes the request:
   - Extracts channel identifier (ID, handle, or username) via `extractChannelId()`
   - Resolves channel ID using YouTube Data API v3
   - Fetches channel info and upload playlist
   - Paginates through all videos using `playlistItems` API
   - Generates analytics with `generateAnalytics()` from `src/lib/youtube.ts`
3. Frontend displays results in tabbed interface (Overview, Monthly, Yearly, Top Videos, All Videos)

### Authentication Flow

- Middleware (`src/middleware.ts`) protects routes via Supabase session
- Protected routes: `/profile`
- Auth routes (`/auth/login`, `/auth/register`) redirect authenticated users to home
- OAuth callback handled at `/auth/callback/route.ts`

### Environment Variables Required

```
YOUTUBE_API_KEY=           # YouTube Data API v3 key from Google Cloud Console
NEXT_PUBLIC_SUPABASE_URL=  # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # Supabase anonymous key
```

### Path Aliases

`@/*` maps to `./src/*` (configured in tsconfig.json)

## Legacy Directory

The `legacy/` folder contains a standalone Python script (`tests/parse_youtube_videos.py`) that parses downloaded YouTube HTML pages and generates static HTML reports. This was the original implementation before the Next.js app.
