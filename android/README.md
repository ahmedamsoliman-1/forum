# Forum One Mobile

The Android companion for [Forum One](../README.md): the whole floor in your
pocket — catalog, Q&A **and the owner console**.

Built with Kotlin + Jetpack Compose (deliberately not the same stack or look
as Raff Mobile). It talks to the same versioned REST API as the web app
(`/api/v1`, `Authorization: Bearer <jwt>`); there is no separate backend.

## What it does

**Public (no account needed)**

- Home: platform snapshot, the catalog, recently asked questions
- Catalog with search + category filters; product pages with links,
  maintainers and per-product Q&A
- Question lists with sort (active / newest / top / unanswered) and status
  filters; thread pages with votes and accepted answers
- Ask as a guest (name only) or signed in; answer as a guest too

**Signed in** (Firebase email/password + Google, or the instance password)

- Vote on questions and answers, accept the answer that solved it
- Post as yourself with your role badge

**Owner / maintainer console** — full parity with the web console

- Overview: products, open questions, unanswered queue
- Product editor: every field (name, slug, tagline, description, category,
  status, tags, links, Raff slug, maintainers) plus logo & cover upload
- Question triage: pin / lock / close / reopen from the thread page

## Run it

```bash
# against a local dev server (defaults to http://10.0.2.2:3000 in debug)
./gradlew :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Local overrides go in `android/local.properties` (gitignored):

```properties
forum.api.base.url=http://10.0.2.2:3000     # debug build default
forum.api.release.url=https://forum.aamsdn.space
forum.google.web.client.id=...              # Google sign-in (optional)
forum.keystore.file=forum-release.keystore  # release signing (optional)
forum.store.password=...
forum.key.alias=...
forum.key.password=...
```

Drop a real `google-services.json` next to `app/build.gradle.kts` and
Firebase auth (email/password + Google) switches on automatically; without
it the app still builds and the instance password sign-in works.

## Release

Releases are published to **Raff** (`https://raff.aamsdn.space/p/forum-one`)
by GitHub Actions, exactly like Raff Mobile and Wadah:

1. Push a tag `mobile-v<version>` (stable), or run the
   **Forum One Mobile APK** workflow manually with a version + channel.
2. CI builds a signed release APK (`environment: mobile-release` secrets:
   `FORUM_ANDROID_KEYSTORE_BASE64`, `FORUM_STORE_PASSWORD`, `FORUM_KEY_ALIAS`,
   `FORUM_KEY_PASSWORD`, `RAFF_PUBLISH_TOKEN`), attaches it to a GitHub
   release, and uploads it to Raff via `scripts/publish-mobile.mjs`.
3. The version comes from the tag/workflow input (`versionName`); the
   `versionCode` is the GitHub run number.

```bash
# publish manually against a local build
RAFF_PUBLISH_TOKEN=... node scripts/publish-mobile.mjs \
  --file android/app/build/outputs/apk/release/app-release.apk \
  --version 0.1.0 --channel stable
```

## Layout

```
app/src/main/java/space/aamsdn/forum/
  MainActivity / ForumApplication   entry points (Hilt)
  di/AppModule.kt                   OkHttp + Retrofit + Json + ImageLoader
  data/remote/                      ForumApi (Retrofit), DTOs, AuthInterceptor
  data/auth/SessionManager.kt       Bearer token + identity (DataStore)
  ui/theme/                         “Ion field” Compose theme (dark-native)
  ui/components/                    cards, chips, vote controls, rows
  ui/navigation/ForumApp.kt         NavHost + bottom bar + gradient Ask FAB
  ui/screens/                       home, catalog, product, questions, thread,
                                    ask, sign-in, account, console, editor
```
