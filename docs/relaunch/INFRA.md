# Creatix relaunch: infrastructure (P0)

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
- Rules: `firestore.rules` is a **deny-all** placeholder, deployed with `firebase deploy --only firestore:rules,firestore:indexes`. An anonymous REST read returns `403`. The server uses `firebase-admin`, which bypasses the rules. P4 replaces the placeholder.
- Indexes: `firestore.indexes.json` is empty for now.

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
- P3 wires `firebase-admin` with an `external_account` credential whose subject token comes from `getVercelOidcToken()` (`@vercel/oidc`).
- **Local development uses the Firebase emulators**, not a pulled OIDC token: run `firebase emulators:start` and set `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` and `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`. `firebase-admin` then talks to the emulators and needs no credentials. The four `GCP_*` values are still in `.env.local` so local and Development envs match, but they do nothing locally.
- **Status: pending.** Creating IAM resources (SA, pool, role bindings) was blocked by the agent's permission policy, so Miguel must run the commands in "Manual actions" below.
- Fallback: a dedicated SA key stored only as Vercel env vars (`FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`). Use it only if WIF cannot work.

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
- `firestore.rules` (deny-all) and `firestore.indexes.json`.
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
