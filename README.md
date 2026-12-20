# Forum One

The front door to everything on **aamsdn.space** — a products catalog and Q&A
platform. Browse every product, ask a question about any of them (or the
platform in general), and get answers from the community, maintainers and the
owner. Built as a standalone Next.js app with a versioned REST API that powers
both this web UI and the upcoming native Android/iOS companions.

```
┌──────────────────────────────────────────────────────────────┐
│  web (Next.js 15)          mobile (Android / iOS, planned)   │
│        │                            │                        │
│        └──────────┬─────────────────┘                        │
│                   ▼                                          │
│            /api/v1/*  (cookie or Bearer JWT)                 │
│                   ▼                                          │
│      Upstash Redis (data) · GCS bucket (images)              │
│            Firebase Auth · owner console (/console)          │
└──────────────────────────────────────────────────────────────┘
```

## Features

- **Catalog** — every product (`dev`, `duewise`, `gate`, `raff`, `vault`,
  `horizon`, `rgp`, `orbit`, `gallery`, `jira`, `pipe`, `link`, `prism`,
  `keyforge`, …) with status, category, tags, links, logo & cover images.
- **Q&A floor** — ask site-wide or per product, answer, vote, accept the
  answer that solved it. Guests can ask and answer with just a name; voting
  and accepting need an account.
- **Roles** — `owner` (full console), `maintainer` (per-product badge),
  `member`, plus guests. Resolved from env lists and per-product assignments.
- **Owner console** — `/console`: manage products (edit, images, maintainers,
  status), triage questions (pin / lock / close), see what needs answers.
- **Mobile-ready API** — everything the UI does is a documented REST call
  under `/api/v1`, authenticated by the same session JWT (cookie on web,
  `Authorization: Bearer` on mobile via `/api/auth/mobile`).
- **Images** — logos and covers upload to the shared GCS bucket
  (`gs://aamsdn.space/forum-one/...`) and stream back through `/img/<key>`.

## Stack

| Concern    | Choice                                                      |
| ---------- | ----------------------------------------------------------- |
| Framework  | Next.js 15 (App Router, TypeScript, Tailwind v4)            |
| Data       | Upstash Redis (REST) — local file-backed dev store fallback |
| Auth       | Firebase (email + Google) → signed session JWT (jose)       |
| Images     | Google Cloud Storage (`aamsdn.space` bucket, local fallback)|
| Motion     | CSS-driven reveals (IntersectionObserver), no-JS safe       |
| Design     | “Ion field” — deep navy, violet→cyan, dark-native           |

## Getting started

```bash
pnpm install
pnpm seed        # 14 products + sample Q&A (idempotent; --reset to reseed)
pnpm dev         # http://localhost:3000 — works with zero credentials
```

Without `UPSTASH_REDIS_REST_URL/TOKEN` the app runs on a file-persisted dev
store (`.dev-data/kv.json`) and image uploads stay local (`storage/`), so the
whole product is usable offline.

### Local sign-in (dev only)

Set `ADMIN_PASSWORD` in `.env.local`, then sign in on `/signin` with that
password — you become `instance@forum.local` with the **owner** role. Firebase
sign-in (email + Google) activates automatically once the Firebase env vars
are present.

## Environment

Everything lives in `.env` / `.env.local` (see `.env.example`):

| Variable                      | Purpose                                             |
| ----------------------------- | --------------------------------------------------- |
| `APP_NAME`                    | Display name (default `Forum One`)                  |
| `NEXT_PUBLIC_APP_URL`         | Canonical URL (used in metadata + links)            |
| `AUTH_SECRET`                 | Session JWT signing secret (required in prod)       |
| `OWNER_EMAILS`                | Comma-separated owner accounts                      |
| `MAINTAINER_EMAILS`           | Comma-separated global maintainers                  |
| `ADMIN_PASSWORD`              | Dev-only password fallback → owner session          |
| `NEXT_PUBLIC_FIREBASE_*`      | Client Firebase config                              |
| `FIREBASE_SERVICE_ACCOUNT`    | JSON service account (server token verification)    |
| `UPSTASH_REDIS_REST_URL/TOKEN`| Redis (omit → local dev store)                      |
| `GCS_BUCKET`, `GCS_PREFIX`    | `aamsdn.space`, `forum-one`                         |
| `GOOGLE_APPLICATION_CREDENTIALS` / `GCS_KEY_FILE` | GCS credentials (falls back to the Firebase SA) |
| `GCS_PUBLIC_URL`              | Optional public base for bucket URLs                |
| `MAX_IMAGE_MB`                | Upload size cap (default 12)                        |

## Scripts

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `pnpm dev`        | Dev server (offline-capable fallbacks)        |
| `pnpm build`      | Production build                              |
| `pnpm typecheck`  | `tsc --noEmit`                                |
| `pnpm seed`       | Seed catalog + sample Q&A (idempotent)        |
| `pnpm seed:reset` | Flush Forum One keys, then seed               |
| `pnpm start`      | Serve the production build                    |

## The API (v1)

All routes accept the web session cookie **or** `Authorization: Bearer <jwt>`
(mobile). CORS is open for GET/POST/PATCH/DELETE with JSON bodies.

| Method   | Route                            | Notes                                    |
| -------- | -------------------------------- | ---------------------------------------- |
| `GET`    | `/api/v1/me`                     | Current user (or guest)                  |
| `GET`    | `/api/v1/products`               | Full catalog                             |
| `GET`    | `/api/v1/products/:id`           | One product                              |
| `POST`   | `/api/v1/products`               | Owner — create                           |
| `PATCH`  | `/api/v1/products/:id`           | Owner — update                           |
| `GET`    | `/api/v1/questions`              | `?sort=&status=&scope=&q=&limit=`        |
| `GET`    | `/api/v1/questions/:id`          | Thread + replies + votes                 |
| `POST`   | `/api/v1/questions`              | Ask (guest: `name`, `body`, `scope`)     |
| `PATCH`  | `/api/v1/questions/:id`          | Moderator: pin / lock / close            |
| `POST`   | `/api/v1/questions/:id/replies`  | Answer (guest or member)                 |
| `POST`   | `/api/v1/replies/:id/accept`     | Asker or moderator                       |
| `POST`   | `/api/v1/votes`                  | `{target, id, dir: 1 \| -1}` (members)   |
| `POST`   | `/api/v1/uploads`                | Multipart logo/cover upload (owner)      |
| `POST`   | `/api/auth/firebase`             | Web: exchange Firebase idToken → session |
| `POST`   | `/api/auth/mobile`               | Mobile: idToken → `{token}` Bearer JWT   |
| `POST`   | `/api/auth/password`             | Dev-only owner fallback                  |
| `GET`    | `/img/<key>`                     | Image proxy (products/ prefix only)      |

Health: `GET /api/health`. Mobile deep links: `/.well-known/assetlinks.json`
and `/apple-app-site-association` (via `/api/well-known/*`).

## Android companion

`android/` holds the native Kotlin + Compose app (`space.aamsdn.forum`) with
full parity including the owner console. It shares `/api/v1` with the web UI
(Bearer session from `/api/auth/mobile`) and is released to **Raff** by
GitHub Actions — tag `mobile-v*` or run the *Forum One Mobile APK* workflow.
See [android/README.md](android/README.md).

## Deployment (planned)

Vercel → `forum.aamsdn.space`:

1. Import the repo, framework preset **Next.js**.
2. Set the env vars above (prod Upstash + Firebase SA + GCS creds).
3. `pnpm seed` once against prod Redis (or add products via console).
4. Point the DNS record at Vercel.

## Project layout

```
src/
  app/            routes — /, /products, /questions, /p/[slug], /t/[id],
                  /ask, /signin, /account, /about, /console/*,
                  /api/auth/*, /api/v1/*, /img/*, /.well-known/*
  components/     design system (cards, badges, markdown, forms, motion)
  lib/            env, redis (Kv + dev store), repo (all data access),
                  session, auth, storage, images, validation, api, cors
  middleware.ts   CORS preflight + /console gating
scripts/seed.ts   idempotent seeder (14 real products + sample Q&A)
```

See `PLAN.md` for the roadmap and what is intentionally still open.
