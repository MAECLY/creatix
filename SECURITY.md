# Security Policy

## Supported versions

Creatix is a web app deployed continuously from the `main` branch. Only the
version running at https://creatix-yt.maecly.com and the latest commit on `main`
receive security fixes. Self-hosted instances should update from `main`.

## Reporting a vulnerability

**Do not open a public GitHub issue for security reports.**

Use one of these private channels:

1. **GitHub Security Advisories** — preferred. Open a private advisory at:
   `https://github.com/MAECLY/creatix/security/advisories/new`
2. **Email** — `creatix@maecly.com`, with "Security" in the subject.

Please include:

- A description of the issue and its impact.
- Steps to reproduce, ideally with a minimal proof of concept.
- The affected URL or commit, your browser, and any relevant logs (with
  personal data and tokens redacted).
- Whether you would like credit in the eventual disclosure.

## Response timeline

- **48 hours**: initial acknowledgement.
- **5 business days**: triage assessment with severity (CVSS-aligned).
- **30 days**: target for a fix in mainline. Some issues take longer; we will keep you informed.
- **90 days**: maximum embargo before coordinated public disclosure, unless mutually extended.

## What is in scope

- The Next.js app and its API routes (`src/app/api/`), including the daily
  usage limits that protect the YouTube API quota.
- Authentication and sessions: Firebase Auth, the session cookie, CSRF
  protection, redirects after sign-in, password reset and email verification.
- Firestore security rules (`firestore.rules`) and any path that lets one user
  read or change another user's history, favourites or reports.
- Scheduled email reports and their unsubscribe links.
- Leaks of server-side secrets (YouTube API key, Firebase Admin credentials,
  Resend key, cron secret) to the browser or to logs.

## What is out of scope

- Vulnerabilities in third-party dependencies that are already publicly disclosed (please report upstream).
- Vulnerabilities in YouTube, Google, Firebase, Vercel or Resend themselves; report those to their owners.
- Exhausting the shared YouTube API quota by ordinary use within the published daily limits.
- Self-XSS or social-engineering attacks that require the user to paste arbitrary code into a console.
- Self-hosted instances run by third parties: report to whoever runs them.

## Acknowledgements

Reporters who follow this policy and act in good faith will be credited in the release notes (unless they opt out).
