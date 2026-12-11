---
type: process
status: verified
verified_at: 2026-12-11
consumes: [../objects/shell/club-config.md]
produces: [../objects/shell/app-stage-router.md]
description: Instant embedded fallback render followed by runtime no-cache hydration of /club-config.json
---

# hydrate-club-config

Hydrates `App` state immediately from the build-embedded `public/club-config.json` and then refreshes live from `/club-config.json` at runtime without blocking first paint.

## Input → Movement → Output

Reads `public/club-config.json` both at Vite bundle time (initial state) and via `fetch('/club-config.json', { cache: 'no-cache' })` on mount. Passes raw JSON through `normalizeClubConfig()` to guarantee safe arrays and default club/recruitment fields. Outputs a live `ClubConfig` object distributed to `CrtShell`, `HomeCarousel`, `ProfileView`, `NewsWatchView`, `CaseStudyView`, and `ContactSplitCard`.

## Why this shape

Fetching only at runtime would blank the first frame or fail offline; bundling only at build time would force officers to rebuild Vite just to flip `recruitment.isOpen` or update officer names.

## Steps

1. Synchronously initialize `config` state with `normalizeClubConfig(fallbackConfigRaw)` on mount (`src/App.tsx:2,33-35`).
2. Fire `fetch('/club-config.json', { cache: 'no-cache' })` inside a cancellable `useEffect` (`src/App.tsx:45-60`).
3. If `res.ok`, normalize with `normalizeClubConfig(json)` (`src/utils/orscLogic.ts:287-323`) and update React state; on network failure, silently retain fallback config.

## If you change this

- **Hits:** Initial render safety, static-host zero-rebuild officer updates, and `normalizeClubConfig` unit test #11 (`src/utils/orscLogic.test.ts`)
- **Does not hit:** `IntroPhotoScene` textures (hardcoded in `INTRO_ASSETS`)

## Surfaces

| Surface | Role |
|---|---|
| `src/App.tsx:45-60` | runs runtime fetch & cancellation guard |
| `src/utils/orscLogic.ts:287-323` | sanitizes missing keys/arrays |

## See

- Objects: [club-config](../objects/shell/club-config.md), [app-stage-router](../objects/shell/app-stage-router.md)
- Source: [`src/App.tsx`](../../src/App.tsx)
