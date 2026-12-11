---
type: object
cluster: shell
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/App.tsx
description: Top-level stage machine (cold-open -> preloader -> ready), SPA URL router, and active tape state
---

# App Stage & Router (`App` / `orscLogic`)

The root React state machine (`App` in `src/App.tsx`) and pure URL/math helpers (`src/utils/orscLogic.ts`) that coordinate startup stages (`cold-open` → `preloader` → `ready`), History API routing, and active VHS index.

## Why this shape

Avoids a router dependency while guaranteeing `?autostart=1` skips directly to `ready` for automated verification and deep links (`/profile`, `/news-watch`, `/work/:slug`, `/contact`) bypass the Cold Open cleanly. Pure math, routing, and formatting stay decoupled in `src/utils/orscLogic.ts` so `node:test` can verify them in milliseconds without DOM/WebGL.

## Shape

- Startup stage selector `getInitialStage()` checks `?autostart=1` (→ `ready`), non-root paths (→ `preloader`), and `/` (→ `cold-open`). Citations: `src/App.tsx:19-30`
- State holds `config`, `stage`, `route`, and `activeTapeIndex` (default `0`, pointing to `orsc-overview`). Citations: `src/App.tsx:32-42`
- `navigate()` pushes `window.history.pushState` using `routeToPath()`; `popstate` syncs back via `parseRoute()`. Citations: `src/App.tsx:63-77`, `src/utils/orscLogic.ts:161-195`
- `openTape(slug)` updates `activeTapeIndex` when found and routes to `{ name: 'work', slug }`. Citations: `src/App.tsx:79-86`
- Builds `homeBottomCenterSlot` metadata JSX only when `route.name === 'home'` and passes it to `CrtShell`. Citations: `src/App.tsx:108-129`, `src/App.tsx:145`
- Note: `handleColdOpenEnter(memberHandle?)` still accepts an optional handle from an earlier sign-in intro (`src/App.tsx:88-97`), though `ColdOpen` now passes no arguments.

## Connected to

- **owns:** `Stage`, `route`, `activeTapeIndex`, `config` state
- **owned-by:** `src/main.tsx` root mount
- **joins:** [club-config](club-config.md), [crt-shell-hud](crt-shell-hud.md), [intro-photo-scene](../scenes/intro-photo-scene.md), [home-vhs-carousel](../scenes/home-vhs-carousel.md)
- **looks-like-but-is-not:** React Router — routing is custom `pushState` + `parseRoute()` in `src/utils/orscLogic.ts`

## If you change this

- **Hits:** Every top-level route mount (`HomeCarousel`, `ProfileView`, `NewsWatchView`, `CaseStudyView`, `ContactSplitCard`), `?autostart=1` test contract, and `src/utils/orscLogic.test.ts` (12 unit tests)
- **Does not hit:** Three.js shader uniforms inside `IntroPhotoScene.tsx` or VHS texture painting in `src/utils/webgl.ts`

## Surfaces

| Surface | Role |
|---|---|
| Browser History API | reads/writes URL path |
| `src/utils/orscLogic.test.ts` | unit-tests `parseRoute`, `routeToPath`, `expDamp`, `computeArcCardTransform`, `normalizeClubConfig` |
| `CrtShell` & route views | receive `route`, `config`, `onNavigate`, `onOpenTape` props |

## See

- Source: [`src/App.tsx`](../../../src/App.tsx)
- Source: [`src/utils/orscLogic.ts`](../../../src/utils/orscLogic.ts)
- Tests: [`src/utils/orscLogic.test.ts`](../../../src/utils/orscLogic.test.ts)
