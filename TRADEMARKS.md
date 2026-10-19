# TRADEMARKS

**Creatix**, **Creatix YT**, the wordmark "Creatix YT" and the Creatix logo belong
to Miguel Angel Esparza Calero, who publishes Creatix as MAECLY.

The logo is a rounded square filled with a diagonal gradient that runs from cyan
(`#00E5FF`, `#06b6d4`) through blue (`#3b82f6`) to violet (`#7C3AED`, `#a855f7`).
It has two forms, and both are the logo:

- **The animated mark.** Inside the square, a white glyph cycles between five
  tool icons: a play button, a bar chart, a tag, a picture frame and a dollar
  sign. Next to it, the wordmark "Creatix YT" is set in bold in the same
  gradient, with the tagline "SMART CREATOR TOOLS" in small capitals below. The
  header and the footer of the web app draw this form
  (`src/components/shared/layout/Logo.tsx`), with optional particles and a glow.
- **The letter alone.** The same gradient square with a white, bold "C". The
  favicon, the Apple touch icon and the PWA icons use this form.

- The code is licensed under the GNU Affero General Public License v3.0 (see
  `LICENSE`). As an additional term under its section 7(e), the licence grants
  no rights under trademark law to these names and marks beyond reasonable and
  customary use in describing where the work came from — for example, "a fork of
  Creatix".
- Forks and derivatives **must** change the product name, wordmark and logo before
  deploying or distributing them. The names "Creatix" and "Creatix YT" may not be
  used to market a fork, or to run a public instance, as if it were the original
  product.
- Running an unmodified copy for yourself or your team is fine. Once it is
  reachable by other people, call it something else and keep the link to its
  source code that AGPL-3.0 section 13 asks for (see `SOURCE_REPO_URL` below).

## What a fork has to replace

The name, the logo and the identifiers of the official instance live in these
places in this repository:

- `src/components/shared/layout/Logo.tsx` — the animated mark, the wordmark
  "Creatix YT" and the tagline.
- `src/app/icon.tsx`, `src/app/apple-icon.tsx`, `src/app/opengraph-image.tsx`
  and `src/app/api/icon/` — the generated favicon, touch icon, PWA icons and
  social preview image.
- `src/app/manifest.ts` — the PWA `name` and `short_name`.
- `src/lib/seo.ts` — `siteName`, the Organization and WebApplication JSON-LD,
  and the page titles built from it.
- `src/messages/es.json` and `src/messages/en.json` — every visible mention of
  "Creatix YT".
- `src/config/site.ts` — `SOURCE_REPO_URL`, the contact address and the owner
  name shown in the footer and on the open-source page. Point
  `SOURCE_REPO_URL` at **your** fork's source code: AGPL-3.0 section 13 requires
  a public instance to offer its users the source it is actually running.
- `src/lib/app-url.ts` — the fallback origin `https://creatix-yt.maecly.com`.
  Set `APP_URL` instead of relying on it.
- `RESEND_FROM_EMAIL` (see `.env.example`) — the sender `creatix@maecly.com`.
  It only works with MAECLY's verified Resend domain anyway.
- `src/app/[locale]/layout.tsx` — the Google Analytics / Tag Manager IDs and the
  Google and Bing site-verification tags of the official instance. Remove them
  or use your own.
- `src/app/[locale]/about/page.tsx` and the footer — the founder's name, photo
  and social links.
- The legal pages (`privacy`, `terms`, `cookies`) describe the official
  instance and name its operator. A public fork must publish its own.

## Other names

The app and its docs mention services it uses or works with. Those names belong
to their owners, and their use here only describes compatibility: YouTube,
Google, Firebase, Google Cloud, Vercel, Resend, Next.js, React, Cloudflare,
GitHub and similar marks. Creatix is not affiliated with, endorsed by or
sponsored by YouTube or Google. Licence notices for the third-party packages
Creatix depends on are in `THIRD-PARTY-NOTICES.md`.

Copyright © 2026 Miguel Angel Esparza Calero (MAECLY).
