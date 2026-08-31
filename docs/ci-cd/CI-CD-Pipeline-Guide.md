# CI/CD Pipeline Guide

This describes the actual CI/CD pipeline for this repo — everything below matches
`.github/workflows/ci.yml` exactly. There's a single workflow file; it runs checks
first and only deploys if they pass.

---

## Flow

```mermaid
flowchart LR
    subgraph checks [ci job — runs on every PR and every push to dev/main]
        Lint --> TypeCheck[Type Check]
        TypeCheck --> Test
        Test --> Build
    end
    Build --> Artifact[Upload apps/web/dist artifact]
    Artifact -->|pull_request| Preview[Deploy PR preview channel]
    Artifact -->|push to dev| Dev[Deploy Firebase Hosting 'dev' channel]
    Artifact -->|push to main| Main[Deploy Firebase Hosting 'live' channel]
```

The `preview`, `deploy-dev`, and `deploy-main` jobs all declare `needs: ci` — if
lint, typecheck, test, or build fails, none of them run. That's the fix this
pipeline exists for: previously, deploy triggered independently of CI on the
same push event, so a broken build could still go live.

---

## Environments

| Environment    | Trigger                  | Where it deploys                                                      |
| --------------- | ------------------------ | ----------------------------------------------------------------------- |
| **PR Preview**  | Any PR to `main` or `dev` | A temporary Firebase Hosting preview channel, linked back on the PR     |
| **Dev**         | Push to `dev`             | The `dev` Firebase Hosting channel (`agrirent-project--dev-*.web.app`), refreshed with a 30-day expiry on every push |
| **Production**  | Push to `main`            | The `live` Firebase Hosting channel — the production URL                |

There is only **one Firebase project** (`agrirent-project`) and **one Hosting
site**. Dev isn't a separate project — it's a Hosting channel within the same
project, which is the free-tier-friendly way to get an isolated dev URL without
provisioning more infrastructure. All three deploy targets build from the same
`VITE_FIREBASE_*` secrets, so dev and production currently point at the same
Firestore/Auth/Storage backend — there's no data isolation between them yet.

---

## Required GitHub Secrets

Configure these under **Settings → Secrets and variables → Actions**:

| Secret                              | Used for                                                        |
| ------------------------------------ | ---------------------------------------------------------------- |
| `FIREBASE_SERVICE_ACCOUNT`           | Auth for `FirebaseExtended/action-hosting-deploy` (a Firebase service account JSON key, base64/plain as the action expects) |
| `VITE_FIREBASE_API_KEY`              | Build-time Firebase config, baked into the built app             |
| `VITE_FIREBASE_AUTH_DOMAIN`          | Same                                                              |
| `VITE_FIREBASE_PROJECT_ID`           | Same                                                              |
| `VITE_FIREBASE_STORAGE_BUCKET`       | Same                                                              |
| `VITE_FIREBASE_MESSAGING_SENDER_ID`  | Same                                                              |
| `VITE_FIREBASE_APP_ID`               | Same                                                              |
| `VITE_FIREBASE_MEASUREMENT_ID`       | Same                                                              |

`GITHUB_TOKEN` is provided automatically by Actions — no setup needed.

### Getting `FIREBASE_SERVICE_ACCOUNT`

```bash
firebase init hosting:github
```

This walks you through creating the service account and adding the secret to
the repo automatically. (It's what `FirebaseExtended/action-hosting-deploy`
expects — no Workload Identity Federation, no `gcloud` setup required.)

---

## Branch setup

The `ci.yml` triggers reference a `dev` branch that needs to exist:

```bash
git checkout main
git checkout -b dev
git push -u origin dev
```

Feature branches → PR into `dev` → merge (deploys to the dev channel) → PR
`dev` into `main` when ready to ship → merge (deploys to production).

---

## What's *not* in this pipeline (on purpose)

- **Firestore rules / indexes / storage rules are not auto-deployed.** They're
  security-sensitive, so they stay a manual step:
  `firebase deploy --only firestore:rules,firestore:indexes,storage`.
- **No Cloud Functions.** The Firebase project is on the Spark (free) plan,
  which doesn't support deploying Cloud Functions at all (even 2nd-gen
  functions with zero usage require a Blaze billing account attached). The
  app talks to Firestore directly from the client instead — see
  `apps/web/src/services/*.ts`.
- **No staging environment.** Only dev and production exist. Add one later by
  duplicating the `deploy-dev` job with a `stage` branch/channel if needed.
- **No Workload Identity Federation.** WIF is Google-recommended for
  production-grade CI, but it requires a GCP project with WIF pools/providers
  configured (`gcloud` setup, not just Firebase). For a single-project, free-tier
  app, a scoped service account key stored as a GitHub secret is the simpler
  option and is what's actually wired up. `scripts/setup-wif.sh` is still in
  the repo if you want to move to WIF later, but nothing currently uses it.

---

## Troubleshooting

**"Permission denied" during deploy** — the `FIREBASE_SERVICE_ACCOUNT` secret
is missing, expired, or the service account lacks the Firebase Hosting Admin
role.

**Deploy job didn't run** — check the `ci` job actually succeeded first; `needs: ci`
means any failure upstream skips deploy entirely. Check the Actions tab for
which step failed.

**"Build failed: Cannot find module"** — usually a stale lockfile or cache.
Locally: `rm -rf node_modules && pnpm install`.
