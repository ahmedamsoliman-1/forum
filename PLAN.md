# Forum One — plan & status

Last updated: 2026-12-20 (v1 shell complete, pre-deploy)

## Where we are

**Done — the whole web platform works end to end:**

- [x] Repo bootstrap: Next.js 15 + TS + Tailwind v4, pnpm, tsx, env loading
- [x] Data layer: Upstash Redis with a file-persisted dev store fallback
      (`.dev-data/kv.json`) — `pnpm dev` needs zero credentials
- [x] Auth: Firebase (email + Google) → signed session JWT (cookie + Bearer);
      dev password fallback signs in as owner; roles owner/maintainer/member
      resolved at request time
- [x] Catalog: 14 real products seeded, product pages with links, logos &
      covers (GCS `aamsdn.space/forum-one` prefix, `/img/<key>` proxy)
- [x] Q&A: ask (member or guest with a name), answer, vote, accept, pin /
      lock / close; per-product and site-wide scopes; markdown rendering
- [x] Owner console: overview, product CRUD + image uploads + maintainers,
      question triage
- [x] REST API v1 shared by web and future mobile (cookie or Bearer);
      `/api/auth/mobile` token exchange; CORS; well-known deep-link files
- [x] “Ion field” design system, platform shell: wide header, left rail,
      bottom tab bar on mobile, responsive 1/2/3/4-column grids — visually
      distinct from Raff
- [x] Seeder (`pnpm seed` / `pnpm seed:reset`), typecheck + production build
      pass, seeded dev data verified through the API
- [x] Android companion (`android/`): Kotlin + Compose, full parity incl.
      owner console, Firebase + instance-password sign-in, guest ask/answer,
      votes, accepts, moderation, product editor with image upload — verified
      end to end on an emulator against the live dev API
- [x] Release pipeline like Raff/Wadah: `mobile-android.yml` builds a signed
      APK, publishes to Raff via `scripts/publish-mobile.mjs`
      (product slug `forum-one`); `mobile-checks.yml` gates PRs

## Next up

1. **First mobile release** — create the `mobile-release` environment with
   `RAFF_PUBLISH_TOKEN` + the four keystore secrets, then tag `mobile-v0.1.0`. — taglines/descriptions for `dev`, `rgp`,
   `jira` (and `orbit`) are best-guess placeholders; fix in `/console`.
2. **Deploy** — Vercel project → `forum.aamsdn.space`, prod env vars
   (Upstash, Firebase SA, GCS creds, `AUTH_SECRET`, `OWNER_EMAILS`), run seed
   against prod, add DNS record.
3. **First users** — enable real Firebase auth providers in the Firebase
   console; add maintainer emails per product. Drop `google-services.json`
   into `android/app/` for mobile sign-in.
4. **Logos & covers** — upload real art per product via the console.

## Later / open ideas

- **iOS companion** — the Android app defines the pattern; `/api/v1` and
  `/api/auth/mobile` are ready for it. (Android is done; it shares nothing
  visually with Raff Mobile: Kotlin + Compose vs Expo, Ion-field vs ember.)
- Reply editing/deletion windows for authors; rich link previews in markdown.
- Search beyond title/body prefix match (tags, product names).
- Rate limiting for guest posts (Upstash-based) before public launch.
- Email/notifications when a question gets answered.
- Sitemap + structured data (QAPage) for SEO.

## Decisions worth remembering

- One versioned API (`/api/v1`) for web + mobile — no separate “mobile API”.
- Same session JWT for cookie and Bearer; roles are **not** in the token,
  they are resolved per request so changes apply instantly.
- Images go to the shared GCS bucket under a `forum-one/` prefix; keys under
  `products/` are public via the proxy route.
- The dev store + local storage fallbacks are features, not stubs — they keep
  `pnpm dev` fully usable offline and in CI.
- Raff stays untouched; Forum One only links out to it (product “Downloads”).
