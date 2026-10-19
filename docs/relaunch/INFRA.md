# Creatix relaunch: infrastructure (P0, P3, P4)

This file lists the cloud resources behind the relaunch. It holds **no secrets**: values live in Vercel env vars and in the local, gitignored `.env.local`.

## Firebase / Google Cloud (Spark plan, no billing)

| Item | Value |
|---|---|
| Project ID | `youtube-analytics-profile` (display name "Creatix") |
| Project number | `785289769648` |
| Plan | Spark. GCP billing is closed: never enable Blaze or Cloud Functions |
| Web app | `creatix`, app ID `1:785289769648:web:d9e75b09bc6e6f057bc175` |
| Auth domain | `analytics-profile.firebaseapp.com` (the project's default Hosting site) |
| Storage bucket | `youtube-analytics-profile.firebasestorage.app` (in the SDK config; Storage is not used) |

### APIs enabled
`firestore.googleapis.com`, `identitytoolkit.googleapis.com`, `firebaserules.googleapis.com`, `iam.googleapis.com`, `iamcredentials.googleapis.com`, `sts.googleapis.com`.

### Firestore
- `(default)` database, **Native mode**, location **`nam5`**, `freeTier: true`. It was created on Spark with `gcloud firestore databases create` and needed no billing.
- Rules: `firestore.rules` **denies every client read and write** (`allow read, write: if false` on `/{document=**}`), deployed with `firebase deploy --only firestore:rules,firestore:indexes --project youtube-analytics-profile`. All data access is server side through `firebase-admin`, which bypasses the rules. `npm run test:rules` proves the denial for anonymous and signed-in clients (see "Data (P4)").
- Indexes: `firestore.indexes.json` has one composite index, `history` (`bookmarked` ASC, `lastSearchedAt` ASC), used to trim old history entries. Deployed 2026-10-18.
- TTL policies are **not available on Spark**: `gcloud firestore fields ttls update expiresAt --collection-group=usage --enable-ttl` and the `"ttl": true` field override both fail with `403 Project youtube-analytics-profile has billing disabled`. Expiry is enforced on read instead, and P5's cron deletes documents whose `expiresAt` has passed.

### Authentication
- Subtype `FIREBASE_AUTH`, not Identity Platform. The upgrade to Identity Platform via `identityPlatform:initializeAuth` fails with `BILLING_NOT_ENABLED`. Auth was initialized with the console's "Get started" button, since no admin API does it on Spark.
- Sign-in providers:
  - **Email/Password**: enabled through the Identity Toolkit admin v2 `config` API (`signIn.email.enabled=true`, `passwordRequired=true`).
  - **Google**: enabled in the console, which auto-creates the OAuth web client. You can check it with `GET admin/v2/projects/youtube-analytics-profile/defaultSupportedIdpConfigs/google.com`.
- Authorized domains:
  - `localhost`
  - `analytics-profile.firebaseapp.com`
  - `analytics-profile.web.app`
  - `creatix-yt.maecly.com` (production)
  - `creatix-git-relaunch-migelangelecs-projects.vercel.app` (preview of the `relaunch` branch)
  - `creatix-migelangelecs-projects.vercel.app`
  - `creatix-yt.vercel.app`
  - Wildcards such as `*.vercel.app` are not allowed. Other preview branches need their concrete alias added.
- The REST calls use a gcloud user token plus the header `x-goog-user-project: youtube-analytics-profile`.

### firebase-admin credentials on Vercel
**Chosen design: Workload Identity Federation (WIF) with Vercel OIDC.** No long-lived keys.
- Vercel project OIDC: `oidcTokenConfig = { enabled: true, issuerMode: "team" }`, which is already on.
- Issuer: `https://oidc.vercel.com/migelangelecs-projects`. Audience: `https://vercel.com/migelangelecs-projects`.
- Token subject: `owner:migelangelecs-projects:project:creatix:environment:<production|preview|development>`.
- Resources to create:

| Resource | Name |
|---|---|
| Workload identity pool | `vercel` (global) |
| OIDC provider | `vercel`, condition `assertion.owner == 'migelangelecs-projects' && assertion.project == 'creatix' && assertion.environment in ['production', 'preview']` |
| Service account | `creatix-vercel@youtube-analytics-profile.iam.gserviceaccount.com` |
| SA project roles | `roles/firebaseauth.admin`, `roles/datastore.user` |
| On the SA itself | `roles/iam.serviceAccountTokenCreator` (signBlob for `createCustomToken`) and `roles/iam.workloadIdentityUser` for `principalSet://iam.googleapis.com/projects/785289769648/locations/global/workloadIdentityPools/vercel/attribute.environment/production` and `.../attribute.environment/preview` |

- Env vars, which are not secret:
  - `GCP_PROJECT_NUMBER=785289769648`
  - `GCP_SERVICE_ACCOUNT_EMAIL=creatix-vercel@youtube-analytics-profile.iam.gserviceaccount.com`
  - `GCP_WORKLOAD_IDENTITY_POOL_ID=vercel`
  - `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID=vercel`
- **Environment scope.** Only `production` and `preview` OIDC tokens can impersonate the SA. The provider condition rejects `development` tokens, and the `workloadIdentityUser` binding is limited to `attribute.environment/production` and `attribute.environment/preview` (defense in depth). There is a single Firebase project that holds real users and data, and the SA has `roles/firebaseauth.admin` (create, delete and impersonate users, mint custom tokens) plus `roles/datastore.user`. A `VERCEL_OIDC_TOKEN` pulled to a laptop with `vercel env pull` (valid for about 12 h) must not be able to reach that.
- Preview deploys of any branch still get admin access to the real project. Before P3 opens previews to untrusted branches, consider a separate preview SA with narrower roles.
- P3 wires `firebase-admin` with an `external_account` credential whose subject token comes from `getVercelOidcToken()` (`@vercel/oidc`). See "Auth (P3)" below.
- **Local development uses the Firebase emulators**, not a pulled OIDC token: run `firebase emulators:start` and set `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` and `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`. `firebase-admin` then talks to the emulators and needs no credentials. The four `GCP_*` values are still in `.env.local` so local and Development envs match, but they do nothing locally.
- **Status: done.** Miguel created the SA, pool, provider and bindings on 2026-10-18 with the commands in "Manual actions" below (the agent's permission policy blocks IAM changes).
- Fallback: a dedicated SA key stored only as Vercel env vars (`FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`). Use it only if WIF cannot work.

## Auth (P3)

### Session flow
1. The browser signs in with the Firebase web SDK (`src/lib/firebase/client.ts`): email/password, or Google with a popup (full-page redirect when the popup is blocked). The SDK uses `inMemoryPersistence`, so no Firebase token is stored in the browser.
2. `AuthContext` gets a CSRF token (`GET /api/auth/csrf`, httpOnly `creatix_csrf` cookie, path `/` since P4) and POSTs the fresh ID token to `/api/auth/session` with the `x-csrf-token` header.
3. The route checks same origin (`Origin` must be the request host or `APP_URL`) and the double-submit token, runs `verifyIdToken(idToken, true)`, requires `auth_time` within 5 minutes and calls `createSessionCookie` (7 days). It sets `__session` (httpOnly, `Secure`, `SameSite=Lax`, path `/`) plus `creatix_signed_in=1`, a readable hint so the client only asks `GET /api/auth/session` when a session may exist.
4. The client SDK is signed out right away (Firebase "manage session cookies" guidance). From then on the cookie is the only session; `useAuth().user` comes from `GET /api/auth/session`.
5. Server side, `getCurrentUser(request?)` (`src/server/auth/session.ts`) runs `verifySessionCookie(cookie, true)`, which checks signature, expiry, revocation and disabled users. Reads (GET/HEAD) are cached in memory for 60 s per cookie; mutating requests (any other method) always skip the cache. Logout and account deletion call `revokeCachedSessions(uid)`, which evicts every cached entry of the uid and rejects entries whose verification started before that moment (so checks in flight during the revocation are not cached as valid). The cache is per server instance: another warm instance may keep serving a revoked cookie for reads for up to 60 s, but never for a mutation. Requests without a cookie never load firebase-admin.
6. `proxy.ts` (Node runtime) guards `/profile`: no cookie, or a cookie that fails verification, redirects to `/{locale}/auth/login?redirectTo=<safe path>`. Public and static pages never touch Firebase. The profile layout verifies again and loads the fresh user record.
7. `POST /api/auth/logout` clears the cookies and calls `revokeRefreshTokens(uid)`, which invalidates every session cookie of the user. Signing out therefore signs out everywhere (the profile's "Sign out everywhere" uses the same route).

Other routes, all CSRF-protected: `POST /api/auth/password-reset`, `POST /api/auth/verify-email`, `POST /api/auth/profile` (display name) and `POST /api/auth/delete` (needs a re-authenticated ID token from the last 5 minutes for the same uid; deletes the user data first and fails closed with `500 delete_failed` if that fails, then deletes the Firebase user, then clears the cookies).

CSRF guard (`checkCsrf`, every state-changing route: `/api/auth/*`, `/api/history` POST/PATCH/DELETE, `/api/feedback` POST): same origin (403 `cross_origin`), `Content-Type: application/json` (415 `unsupported_media_type`) and the double-submit token (403 `invalid_csrf`). The client sends them through `csrfFetch` (`src/lib/auth/api.ts`).

Client IP (`getClientIp`, `src/server/request.ts`): `x-vercel-forwarded-for`, then `x-real-ip`, both written by the Vercel edge. The leftmost `X-Forwarded-For` is client controlled and is never used. Off Vercel there is no IP: usage limits skip the request and password reset fails closed with a generic 429.

### Emails (Resend instead of Firebase templates)
- `generatePasswordResetLink` / `generateEmailVerificationLink` with `actionCodeSettings.url = {APP_URL}/{locale}/auth/action`. The returned Firebase link is rewritten to `{APP_URL}/{locale}/auth/action?mode=...&oobCode=...`, so the code is consumed by our page (`applyActionCode`, `verifyPasswordResetCode`, `confirmPasswordReset`), never by the Firebase-hosted page. `APP_URL` hosts must be authorized domains (they are).
- Templates: `src/emails/auth.ts`, copy in `src/messages/{es,en}.json` under `emails`. Sender `RESEND_FROM_EMAIL`.
- Password reset answers `200 {ok:true}` whether or not the account exists, and is rate limited per IP (5/day) and per email hash (3/day) through the `usage` seam (`passwordReset` bucket), before the account lookup. A global cap of 40 real sends/day is checked inside `after()` only once the account lookup returned a link, and given back when the send fails, so requests for unknown addresses cannot exhaust it. No trusted IP or no counters: generic `429`. Verification emails: 5/day per uid.
- Every send goes through `src/server/email/send.ts`: a global guard of 90 emails/day (`EMAIL_DAILY_SEND_LIMIT`, below the Resend free 100/day), and low-value emails (`kind: 'notification'`, feedback notifications) also stop at 20/day (`EMAIL_NOTIFICATION_DAILY_LIMIT`), so auth emails always keep at least 70. The counters live in Firestore, so they are global across instances. A tripped guard logs a warning; an unavailable counter means nothing is sent.
- Without `RESEND_API_KEY` nothing is sent: development and emulator runs log the message (with the link) to the server console; production refuses.

### firebase-admin credentials (`src/server/firebase/admin.ts`)
`getAdminApp()` / `getAdminAuth()` / `getAdminFirestore()` share one app. First match wins:
1. `FIREBASE_AUTH_EMULATOR_HOST` or `FIRESTORE_EMULATOR_HOST` set: emulator, project id only.
2. On Vercel (`VERCEL` or `VERCEL_OIDC_TOKEN`) with the four `GCP_*` vars: WIF. A google-auth-library `ExternalAccountClient` with audience `//iam.googleapis.com/projects/$GCP_PROJECT_NUMBER/locations/global/workloadIdentityPools/$GCP_WORKLOAD_IDENTITY_POOL_ID/providers/$GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID`, subject token type `urn:ietf:params:oauth:token-type:jwt`, a subject token supplier that calls `getVercelOidcToken()`, and impersonation of `$GCP_SERVICE_ACCOUNT_EMAIL`. It is wrapped as a firebase-admin `Credential` (`getAccessToken` returns the impersonated token and its `expires_in`).
3. `FIREBASE_CLIENT_EMAIL` + `FIREBASE_PRIVATE_KEY`: service account key (fallback, unused).

The project id comes from `FIREBASE_PROJECT_ID` (or `NEXT_PUBLIC_FIREBASE_PROJECT_ID`). Nothing runs at import time, so `next build` needs no credentials.

### Local development with the emulator
```bash
firebase emulators:start --only auth,firestore --project demo-creatix   # Auth :9099, Firestore :8080, UI :4000
# .env.local
FIREBASE_PROJECT_ID=demo-creatix
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-creatix
NEXT_PUBLIC_FIREBASE_API_KEY=demo-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-creatix.firebaseapp.com
NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
```
The Auth emulator runs on Node; the Firestore emulator needs Java 11+ (on macOS `brew install openjdk`, which `scripts/emulators-exec.mjs` finds even though the formula is keg-only). Email links appear in the `next dev` console and in the emulator UI. `npm run test:integration` and `npm run test:e2e:auth` start the emulator themselves.

### Preview deployments
Server-to-server calls to `/api/auth/session` on a preview work with WIF (the preview OIDC token is accepted). Browser sign-in on a preview also needs the preview host in the Firebase authorized domains (no wildcards). Only the `relaunch` alias is authorized today.

## Data (P4)

All Firestore access is server side (`firebase-admin`, `src/server/data/firestore/*`); clients are denied by the rules. Routes only import the seams from `src/server/data`.

### Store selection (`src/server/data/index.ts`)
First match wins: `DATA_BACKEND=memory|firestore`; Firestore when `FIRESTORE_EMULATOR_HOST` is set or real admin credentials exist (WIF on Vercel, or a service account key); memory otherwise. The Auth emulator alone keeps the memory stores. The backend is picked on the first call and the Firestore module is imported lazily, so `next build` needs no credentials. Memory stores are per process (local development without credentials and unit tests only). On Vercel memory is never an implicit fallback: when Firestore is not usable (WIF or `FIREBASE_PROJECT_ID` missing or wrong) every data call throws `DataBackendMisconfiguredError` and one error is logged, so the email guard and password reset fail closed instead of running per-instance counters; `DATA_BACKEND=memory` is the explicit opt-in.

### Data model (deterministic ids, minimal reads)

| Path | Fields | Notes |
|---|---|---|
| `channelHandleCache/{handleLower}` | `channelId`, `updatedAt`, `expiresAt` | Handle -> id only. Expires after 30 days (YouTube policy): an expired entry is a miss on read. Handles that cannot be doc ids are not cached. |
| `usage/{bucket}_{kind}_{hash}_{period}` | `count`, `expiresAt` | Transaction + `FieldValue.increment`; `release()` gives a unit back (never below 0). `hash` = HMAC-SHA256(`USAGE_HASH_SECRET`, `kind:id`), 32 hex chars, so no raw IP, uid or email hash is stored (global keys stay readable, e.g. `email_global_resend_20261018`). `period` = `yyyymmdd` (UTC), `yyyymmddHH` for `feedbackHour`, `yyyymm` for `emailMonth`. `expiresAt` = write time + 2 days (62 for monthly counters). |
| `users/{uid}/history/{channelId}` | `channelId`, `title`, `thumbnail`, `searchUrl`, `bookmarked`, `lastSearchedAt` | No channel statistics (YouTube 30-day rule). Lists return the newest 50 plus every bookmark (up to 100, second query on the `bookmarked` + `lastSearchedAt` desc index), newest first, so old bookmarks never disappear; upsert is a transaction plus a `count()` and trims non-bookmarked entries beyond 100 (`bookmarked` + `lastSearchedAt` asc index). `clear` uses `recursiveDelete`. |
| `feedback/{autoId}` | `category`, `message`, `goals`, `channelUrl?`, `context?`, `email?`, `uid?`, `locale`, `source`, `status`, `createdAt` | Write only; read in the console. Rate limited with the `feedback` (10/day) and `feedbackHour` (3/hour) usage buckets, keyed by uid or hashed IP. |
| `reports/{uid}` | `updatedAt` | Parent of the user's report subscriptions; deleted (recursively) with the account. |
| `reports/{uid}/channels/{channelId}` | `channelId`, `title`, `frequency` (`weekly`/`monthly`), `locale`, `nextSendAt`, `lastSentAt`, `createdAt`, `snapshot` (`subscriberCount`, `viewCount`, `videoCount`, `capturedAt`) or `null`, `unsubscribeTokenHashes` | P5. At most 3 per user (transaction). ONE previous snapshot, overwritten on every send, never used or kept past 30 days. Only SHA-256 hashes of the latest 6 unsubscribe tokens. Queried as the `channels` collection group (see "Reports and crons (P5)"). |

Account deletion (`accountData.deleteUserData`): `recursiveDelete(users/{uid})`, `recursiveDelete(reports/{uid})` and the user's feedback. Any failure stops the route before `auth.deleteUser`.

Expiry without TTL (Spark): handle cache and usage counters are checked on read (`expiresAt`/`updatedAt`); counters are keyed by day, so old ones are never read again. The daily cleanup cron (P5, `/api/cron/cleanup`) deletes documents with `expiresAt < now`.

### `USAGE_HASH_SECRET`
Random 32-byte hex, added on 2026-10-18 to Vercel **Preview** (Sensitive) and **Development** (different values). Required on Vercel and whenever real credentials (WIF or a service account key, e.g. a self-hosted `next start`) reach a real Firestore: without it the Firestore counters throw (since P5 everything fails closed: the YouTube limits answer 503, email and password reset send nothing). Only the Firestore emulator and local runs without real credentials use the fixed, public dev salt. **Production must get its own value in P8.**

## Reports and crons (P5)

### Vercel Cron (`vercel.json`, Vercel Pro)

| Path | Schedule (UTC) | Job |
|---|---|---|
| `/api/cron/cleanup` | `0 4 * * *` | `src/server/reports/cleanup.ts`: deletes `usage` and `channelHandleCache` docs with `expiresAt < now` and clears report snapshots captured more than 30 days ago. Batches of 500, at most 10 batches per collection per run; the rest waits for the next day. Logs the counts. Replaces Firestore TTL (needs billing, not on Spark). |
| `/api/cron/reports` | `0 14 * * *` | `src/server/reports/cron.ts`: sends the due reports up to the remaining report budget, defers the rest to the next UTC day. |

Both routes require `Authorization: Bearer ${CRON_SECRET}` (Vercel Cron sends it), compared in constant time over SHA-256 digests (`src/server/cron.ts`). Without `CRON_SECRET` (or shorter than 16 chars) they answer 503 and do nothing; a missing or wrong header gets 401. Vercel only runs cron jobs on **Production** deployments; on a preview, trigger them by hand with `vercel curl` (or `curl`) and the Preview secret.

### Report job
1. Budget = min(report bucket left, global daily guard left, monthly guard left) (`src/server/reports/budget.ts`).
2. Due = up to 200 subscriptions with `nextSendAt <= now`, oldest first (collection group `channels`, single-field index on `nextSendAt` in `COLLECTION_GROUP` scope). The first `budget` are sent, the rest get `nextSendAt` = next UTC day.
3. `channels.list` for every channel of the run (50 ids per call, 1 unit each), then per channel `playlistItems.list` + `videos.list` for the 3 most viewed of the 10 latest uploads (2 units).
4. Per subscription: the owner must still exist with a verified email (Admin `getUser`; a deleted user's orphan subscriptions are removed); claim in a transaction (`nextSendAt` must be unchanged; moves it 6 h ahead as a lease and stores the hash of a fresh unsubscribe token), send (`kind: 'report'`, Resend idempotency key `report-{uid}-{channelId}-{yyyymmdd}`), then store the new single snapshot, `lastSentAt` and `nextSendAt` (start of the send day + 7 days, or + 1 calendar month clamped). A budget refusal defers it and every remaining one; a definite failure retries the next day; an uncertain one (thrown, timeout) keeps the regular schedule.

Snapshot rule (YouTube API Services policy, third-party statistics at most 30 days): one snapshot per subscription, overwritten each send. Deltas are shown only when it is at most 30 days old; monthly reports usually get current values only, with a note. The cleanup cron clears older snapshots, so none outlives the window.

Title rule (same policy: API data other than channel ids must be refreshed within 30 days): the stored channel `title` is rewritten from the `channels.list` response every time the cron handles a due subscription, whether it sends the report or skips it (unverified owner). When the channel no longer exists, the title is replaced by the bare channel id. Subscriptions are due at least monthly, so the title is refreshed on the same cadence as the report.

Frequency changes (`PATCH /api/reports`) never bring a report forward of its regular cadence: the same frequency, or a subscription with no report yet, keeps `nextSendAt`; otherwise it becomes the regular date for the new frequency after `lastSentAt` (at the earliest the next UTC day), and a report that is already due stays due. The locale changes only when it is sent.

Unsubscribe: every email carries a new random token (32 bytes, base64url) in the link and in `List-Unsubscribe` + `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058). `GET /api/reports/unsubscribe?token=` shows a confirmation page (changes nothing, so link scanners cannot unsubscribe), `POST` deletes the subscription. No login; collection group `array-contains` lookup on `unsubscribeTokenHashes` (index in `firestore.indexes.json`). Links from the latest 6 emails work.

### Email budget (`src/config/limits.ts`, enforced in `src/server/email/send.ts`)

| Bucket | Limit | Counter |
|---|---|---|
| Every email, per UTC day | 90 (Resend free: 100) | `email_global_resend_{yyyymmdd}` |
| Every email, per UTC month | 2,800 (Resend free: 3,000) | `emailMonth_global_resend-month_{yyyymm}` |
| Feedback notifications | 10/day | `emailNotification_global_resend-notification_{yyyymmdd}` |
| Scheduled reports | 30/day | `emailReport_global_resend-report_{yyyymmdd}` |
| Auth (verification, reset) | the rest, never less than 50/day | (no sub-cap) |

Password reset also has its own caps: 5/day per IP, 3/day per address, 40 real sends/day, and a 2,000/day backstop on account lookups checked before `generatePasswordResetLink` (far above real use, because it also stops lookups for real accounts). Per-IP limits count an IPv6 client by its /64 network and an IPv4-mapped address as IPv4 (`rateLimitIpKey`). Units are released only when the email was definitely not sent.

### Indexes
`firebase deploy --only firestore:indexes --project youtube-analytics-profile` deploys the field overrides on the `channels` collection group: `nextSendAt` (ASC), `unsubscribeTokenHashes` (array-contains) and `snapshot.capturedAt` (ASC), each keeping the default collection-scope indexes.

### Preview Resend `validation_error` (P4 note), root cause
The shared `RESEND_API_KEY` (Development, Preview and Production, set in 2025) is rejected by Resend: `GET /domains` with it answers `400 {"name":"validation_error","message":"API key is invalid"}`. `ADMIN_EMAIL` (shared, readable) is a valid address and the Development `RESEND_FROM_EMAIL` is exactly `Creatix <creatix@maecly.com>`; the Preview `RESEND_FROM_EMAIL` is Sensitive and cannot be read back. The code now validates the sender and recipient and logs the Resend error name, so the next failure is self-explanatory. Fix: a new Resend key (sending access, domain `maecly.com`) for Preview and Development, see the manual actions.

## Vercel

| Item | Value |
|---|---|
| Team | `migelangelecs-projects` (`team_Ju4aWhs7ux1I4CW5U5s4QlqF`) |
| Project | `creatix` (`prj_uVIGr2j1xHskCn3sN2fAVi2gLCDb`) |
| Link | `vercel link --yes --project creatix --scope migelangelecs-projects`. `.vercel/` stays gitignored. The old link pointed to `creatix-yt` |
| Production domain | `creatix-yt.maecly.com` |
| Relaunch preview alias | `creatix-git-relaunch-migelangelecs-projects.vercel.app` |

Env vars added for **Development and Preview only** (Production is untouched until P8):
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `FIREBASE_PROJECT_ID`
- `RESEND_FROM_EMAIL` = `Creatix <creatix@maecly.com>`
- `APP_URL`: `http://localhost:3000` in Development, the relaunch preview alias in Preview
- `CRON_SECRET`: random, a different value per environment
- `GCP_PROJECT_NUMBER`, `GCP_SERVICE_ACCOUNT_EMAIL`, `GCP_WORKLOAD_IDENTITY_POOL_ID`, `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID` (WIF, values above)
- `USAGE_HASH_SECRET` (P4): random, a different value per environment

In **Preview**, every new var except the `NEXT_PUBLIC_*` ones is type **Sensitive** (`APP_URL`, `FIREBASE_PROJECT_ID`, `RESEND_FROM_EMAIL`, `CRON_SECRET` and the four `GCP_*`). This looks like a team policy that applies to non-public Preview vars. Sensitive values cannot be read back or pulled, so check them by name with `vercel env ls preview`, not by value. The non-secret values are listed in this file. To change one, remove it and add it again. The `NEXT_PUBLIC_*` vars and all Development vars are plain encrypted and can be pulled.

`APP_URL` is new and nothing reads it yet. The current code reads `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_BASE_URL`. A later phase (P2 cleanup or P3) must switch that code to `APP_URL` and drop the two old names.

These existing vars are kept: `YOUTUBE_API_KEY`, `RESEND_API_KEY`, `ADMIN_EMAIL`. The Supabase, Ko-fi and Adsterra vars stay until P2 removes their code.

## Resend
- Free plan, verified domain `maecly.com`. Sender: `Creatix <creatix@maecly.com>`.

## Cloudflare
- Zone `maecly.com`, ID `3fd532fe3ec5022c584073a96c3886e8`. P0 made no DNS changes.

## Repo files
- `firebase.json`: Firestore rules and indexes, plus emulators for Auth (9099), Firestore (8080) and UI (4000).
- `.firebaserc`: default project `youtube-analytics-profile`.
- `firestore.rules` (deny-all for clients) and `firestore.indexes.json` (history indexes, plus the `channels` collection group field overrides for reports).
- `vercel.json`: the two daily Vercel Cron jobs (P5).
- `.env.example`: variable names only. It is now un-ignored with `!.env.example`.
- `.gitignore`: adds `supabase/.temp`, Firebase debug logs and service account key names: `*-service-account*.json`, `service-account*.json`, `*-firebase-adminsdk-*.json`, `youtube-analytics-profile-*.json` and `/secrets/`.

## Manual actions (Miguel)
Run these with your own gcloud session. They create the WIF setup described above:

```bash
P=youtube-analytics-profile; PN=785289769648
SA=creatix-vercel@$P.iam.gserviceaccount.com
gcloud iam service-accounts create creatix-vercel --display-name="Creatix Vercel" --project $P
gcloud iam workload-identity-pools create vercel --location=global --display-name=Vercel --project $P
gcloud iam workload-identity-pools providers create-oidc vercel --location=global \
  --workload-identity-pool=vercel --project $P \
  --issuer-uri=https://oidc.vercel.com/migelangelecs-projects \
  --allowed-audiences=https://vercel.com/migelangelecs-projects \
  --attribute-mapping="google.subject=assertion.sub,attribute.project=assertion.project,attribute.environment=assertion.environment" \
  --attribute-condition="assertion.owner == 'migelangelecs-projects' && assertion.project == 'creatix' && assertion.environment in ['production', 'preview']"
for R in roles/firebaseauth.admin roles/datastore.user; do
  gcloud projects add-iam-policy-binding $P --member=serviceAccount:$SA --role=$R --condition=None
done
gcloud iam service-accounts add-iam-policy-binding $SA --project $P \
  --role=roles/iam.serviceAccountTokenCreator --member=serviceAccount:$SA
for ENV in production preview; do
  gcloud iam service-accounts add-iam-policy-binding $SA --project $P \
    --role=roles/iam.workloadIdentityUser \
    --member="principalSet://iam.googleapis.com/projects/$PN/locations/global/workloadIdentityPools/vercel/attribute.environment/$ENV"
done
```

The four `GCP_*` env vars are already set in Vercel for Development and Preview, so nothing else is needed on the Vercel side. Development tokens are rejected on purpose (see "Environment scope" above). To check the condition after creating it:

```bash
gcloud iam workload-identity-pools providers describe vercel --workload-identity-pool=vercel \
  --location=global --project youtube-analytics-profile --format='value(attributeCondition)'
```
