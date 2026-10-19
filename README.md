<h1 align="center">Creatix YT</h1>

<p align="center">
  <b>Free, open-source tools for YouTube creators.</b><br>
  Analyze any public channel, compare channels, and polish your titles, tags, descriptions and thumbnails.
</p>

<p align="center">
  <b>100% free</b> · <b>No ads</b> · <b>No account needed</b> · <b>Open source</b>
</p>

<p align="center">
  <a href="https://creatix-yt.maecly.com/en"><img alt="Open Creatix" src="https://img.shields.io/badge/Open-creatix--yt.maecly.com-06b6d4?style=for-the-badge&labelColor=18181b"></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: AGPL-3.0" src="https://img.shields.io/badge/license-AGPL--3.0-7c3aed?style=flat-square&labelColor=18181b"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-06b6d4?style=flat-square&labelColor=18181b">
  <img alt="Firebase Spark" src="https://img.shields.io/badge/Firebase-Spark-06b6d4?style=flat-square&labelColor=18181b">
  <a href="README.es.md"><img alt="English and Spanish" src="https://img.shields.io/badge/English%20%C2%B7%20Espa%C3%B1ol-UI-06b6d4?style=flat-square&labelColor=18181b"></a>
  <img alt="No ads" src="https://img.shields.io/badge/ads-none-06b6d4?style=flat-square&labelColor=18181b">
  <a href="https://creatix-yt.maecly.com/en"><img alt="Status: live" src="https://img.shields.io/badge/status-live-22c55e?style=flat-square&labelColor=18181b"></a>
</p>

<p align="center">
  <a href="https://creatix-yt.maecly.com/en"><b>Website</b></a> ·
  <a href="#features">Features</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#self-hosting">Self-hosting</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="README.es.md">Español</a>
</p>

> [!TIP]
> **Live at [creatix-yt.maecly.com](https://creatix-yt.maecly.com/en).** Every
> tool works without an account; sign in with Google or email to sync your
> history and get scheduled email reports.

---

## Features

Ten tools, every export, for everyone. The only limits are daily ones that
protect the shared YouTube API quota (see [`src/config/limits.ts`](src/config/limits.ts)).

| Tool | What it does |
|---|---|
| **Channel Analyzer** | Statistics and performance of any public channel, streamed as it loads: monthly and yearly trends, top videos, charts. |
| **Channel Compare** | Up to 5 channels side by side: metrics, charts, title analysis and Shorts breakdown. |
| **Tags Extractor** | Extract and analyze the tags of any video to improve SEO. |
| **Title Generator** | Analyze a channel's title patterns and optimize your next title. |
| **Description Analyzer** | Analyze and optimize video descriptions for SEO. |
| **Comments Analyzer** | Sentiment, topics, languages and spam in a video's comments. |
| **Thumbnail Previewer** | See how your thumbnail looks on phones, tablets, desktops and TVs. |
| **Trending Thumbnails** | Explore the thumbnails of trending videos for inspiration. |
| **Revenue Calculator** | Earnings estimates with CPM ranges, projections and sponsorship analysis. *Estimates, not YouTube data.* |
| **Ads Analyzer** | Plan YouTube ad campaigns with ROI estimates, video selection and budget planning. |

- **Exports for everyone:** PDF, Excel (XLSX), CSV and TXT, generated in your browser.
- **English and Spanish**, with localized URLs (`/en`, `/es`).
- **Installable** as a Progressive Web App.
- **Optional account** (Google or email and password, through Firebase Auth) to sync your search history and saved channels.
- **Scheduled email reports**: a weekly or monthly email with the subscribers, views and top recent videos of up to 3 channels (verified email required).

## Screenshots

<p align="center">
  <img src="docs/screenshots/home.webp" width="100%" alt="Creatix home page: 10 free tools for YouTube creators, with the channel search box">
</p>

| Channel Analyzer | Thumbnail Previewer |
|---|---|
| <img src="docs/screenshots/channel-analyzer.webp" alt="Channel Analyzer results: totals, averages and monthly charts for a public channel"> | <img src="docs/screenshots/thumbnail-previewer.webp" alt="Thumbnail Previewer: an uploaded thumbnail in mobile and desktop YouTube search results"> |

<p align="center">
  <img src="docs/screenshots/profile-reports.webp" width="100%" alt="Profile, Email reports: add a channel and choose a weekly or monthly report">
</p>

<sub>Captured from <a href="https://creatix-yt.maecly.com/en">creatix-yt.maecly.com</a>. The profile screenshot uses a demo account on the same build against the Firebase emulators.</sub>

## Self-hosting

Creatix is designed to run on free tiers. You need:

- **Node.js 22 or newer** and npm.
- A **YouTube Data API v3 key** (`YOUTUBE_API_KEY`), from a Google Cloud project
  with the YouTube Data API v3 enabled. The free quota is 10,000 units a day.
- A **Firebase project on the Spark (free) plan** for accounts, history and usage
  counters. No Blaze plan and no Cloud Functions are needed. For local
  development the Firebase emulators are enough.
- *(Optional)* A **Resend** account and a verified domain to send emails.

### Quick start

```bash
git clone https://github.com/MAECLY/creatix.git
cd creatix
npm ci
cp .env.example .env.local    # set YOUTUBE_API_KEY at least
npm run dev                   # http://localhost:3000
```

The app starts without any backend credentials: the tools work with just
`YOUTUBE_API_KEY`, and features that need Firebase or Resend stay disabled until
they are configured.

### Local Firebase with the emulators

```bash
npm install -g firebase-tools
firebase emulators:start      # Auth on :9099, Firestore on :8080, UI on :4000
```

Then add to `.env.local`:

```bash
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099   # browser SDK; without it the client targets the real project
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
```

### Deploying

The official instance runs on Vercel. Other Node.js hosts work for the tools,
but rate limiting and password reset rely on the client IP that the Vercel edge
sets (`x-vercel-forwarded-for` / `x-real-ip`, see `src/server/request.ts`):
without a trusted IP header per-IP limits are skipped and password reset
answers 429. Make your proxy set `x-real-ip` (and strip any client value).

1. Create a Firebase project (Spark plan), a web app, and enable Authentication
   (email/password and Google) and Cloud Firestore. Deploy the rules with
   `firebase deploy --only firestore`.
2. Set the variables from [`.env.example`](.env.example) in your host:
   `YOUTUBE_API_KEY`, `APP_URL`, the `NEXT_PUBLIC_FIREBASE_*` web config, the
   Firebase Admin credentials (Workload Identity Federation or a service-account
   key), `USAGE_HASH_SECRET` (required with real credentials: the rate-limited
   tools answer 503 without it), and optionally `RESEND_API_KEY`,
   `RESEND_FROM_EMAIL` and `CRON_SECRET`.
3. **Rebrand and point to your source.** The name "Creatix", the logo and the
   official domain are not covered by the licence (see
   [TRADEMARKS.md](TRADEMARKS.md)), and AGPL-3.0 section 13 requires a public
   instance to link to the source code it runs. Set `SOURCE_REPO_URL` in
   [`src/config/site.ts`](src/config/site.ts) to your fork, and replace the
   search-console verification tags in `src/app/[locale]/layout.tsx`.

## Architecture

| Layer | Technology |
|---|---|
| Web app and API | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, on **Vercel** |
| Accounts | **Firebase Authentication** (Spark plan), session cookie verified on the server |
| Data | **Cloud Firestore** (Spark plan): history, favourites, usage counters, feedback |
| Email | **Resend** (free plan) |
| YouTube data | YouTube Data API v3, called only from the server |
| i18n | next-intl (`es`, `en`) |
| Exports | jsPDF, ExcelJS, Papa Parse, in the browser |

Routes and hooks never call Firebase directly: auth and data go through small
seams in `src/server/auth`, `src/server/data` and `useAuth()`, described in
[CLAUDE.md](CLAUDE.md).

## YouTube API Services

Creatix uses YouTube API Services. By using it you agree to the
[YouTube Terms of Service](https://www.youtube.com/t/terms), and the
[Google Privacy Policy](https://policies.google.com/privacy) applies.

- **30-day rule.** Statistics about channels that Creatix stores (history,
  caches) are refreshed or deleted within 30 days, as the YouTube API Services
  Developer Policies require. The retention window lives in
  `YOUTUBE_DATA_RETENTION_DAYS` (`src/config/limits.ts`).
- **Estimates are labelled.** Revenue, CPM and similar figures are calculated by
  Creatix and always shown as estimates, never as YouTube data.
- **Public data only.** Creatix reads public data and does not request access
  to anyone's YouTube account.
- Creatix is not affiliated with, endorsed by or sponsored by YouTube or Google.

## Development

```bash
npm run dev          # development server
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm test             # Vitest unit tests
npm run test:e2e     # Playwright smoke tests (no backend needed)
npm run i18n:check   # Spanish/English parity
npm run build        # production build
npm run notices      # regenerate THIRD-PARTY-NOTICES.md
```

## Contributing

Bug reports, translations and pull requests are welcome. Read
[CONTRIBUTING.md](CONTRIBUTING.md) and agree to the
[Contributor License Agreement](CLA.md); you keep the copyright in what you
write. Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
Report security issues privately, as described in [SECURITY.md](SECURITY.md).

---

Creatix is free software under the [GNU Affero General Public License v3.0](LICENSE).
If you run a modified version for other people, you must offer them its source
code. Contributions are accepted under the [CLA](CLA.md). The names "Creatix"
and "Creatix YT" and the logo belong to MAECLY and are not covered by that
licence; see [TRADEMARKS.md](TRADEMARKS.md). Third-party licences:
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). For a commercial licence or
anything else, write to creatix@maecly.com.

<p align="center">
  <sub>Made by <a href="https://www.maecly.com/about">Miguel Angel Esparza Calero</a> · MAECLY · <a href="https://creatix-yt.maecly.com/en">creatix-yt.maecly.com</a></sub>
</p>
