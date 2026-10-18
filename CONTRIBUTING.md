# Contributing to Creatix

Contributions are welcome: bug reports, fixes, translations, ideas.

## Before you open a pull request

- **Read and agree to the [Contributor License Agreement](CLA.md).** You keep
  the copyright in what you write; the agreement lets the project's owner keep
  publishing Creatix, change its licence or offer it commercially later.
  The pull request template asks you to confirm it.
- **Run the checks.** Every pull request must pass the same gates CI runs:

  ```bash
  npm ci
  npm run lint         # ESLint
  npm run typecheck    # tsc --noEmit
  npm test             # Vitest unit tests
  npm run i18n:check   # Spanish and English messages have the same keys
  npm run build        # production build, no backend credentials needed
  npm run test:e2e     # Playwright smoke tests, when pages, routing or i18n change
  npm run test:rules   # Firestore rules, when firestore.rules changes (needs the emulator)
  ```

  Use npm (the repository ships a `package-lock.json`), Node 20 or newer.
- **Keep it small and say why.** One change per pull request, in
  [Conventional Commits](https://www.conventionalcommits.org/) form with a
  scope: `fix(compare): …`, `feat(export): …`, `docs(readme): …`.
- **Test what you change.** New logic in `src/lib` or `src/server` comes with a
  unit test in `tests/unit/`.

## Ground rules for the code

- No route, page or hook calls Firebase directly: auth and data go through the
  seams described in [CLAUDE.md](CLAUDE.md) (`src/server/auth`,
  `src/server/data`, `useAuth()`).
- Interface text goes through next-intl (`src/messages/es.json` and
  `src/messages/en.json`). Never hard-code a user-visible string, and keep both
  locales in sync.
- Respect the YouTube API Services policies: do not store statistics of
  channels other than the user's own for more than 30 days, and label every
  estimate (revenue, CPM and similar) as an estimate, not YouTube data.
- Every usage limit lives in `src/config/limits.ts`. Do not add calls that spend
  YouTube API quota without going through them.
- Never commit secrets. `.env*` files stay out of Git; document new variables in
  `.env.example`.
- If you add a production dependency, run `npm run notices` and commit the
  updated `THIRD-PARTY-NOTICES.md`. Its licence must be compatible with
  AGPL-3.0; the script flags the ones that are not.

## Licence and name

Creatix is published under the [GNU Affero General Public License v3.0](LICENSE).
The names "Creatix" and "Creatix YT" and the logo are not covered by that
licence: a fork must use its own (see [TRADEMARKS.md](TRADEMARKS.md)). For a
commercial licence or any other arrangement, write to creatix@maecly.com.

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
Security issues go through [SECURITY.md](SECURITY.md), never a public issue.
