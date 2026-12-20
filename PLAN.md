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

## Next up

1. **Review pass on seeded content** — taglines/descriptions for `dev`, `rgp`,
   `jira` (and `orbit`) are best-guess placeholders; fix in `/console`.
2. **Logos & covers** — upload real art per product via the console (GCS or
   local fallback until creds are set).
3. **Deploy** — Vercel project → `forum.aamsdn.space`, prod env vars
   (Upstash, Firebase SA, GCS creds, `AUTH_SECRET`, `OWNER_EMAILS`), run seed
   against prod, add DNS record.
4. **First users** — enable real Firebase auth providers in the Firebase
   console; add maintainer emails per product.

## Later / open ideas

- **Native companions** (Android + iOS) — full parity incl. administration,
  built on `/api/v1` + Bearer sessions; **must look/behave differently from
  Raff’s mobile app**. The API surface is already shaped for this.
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
