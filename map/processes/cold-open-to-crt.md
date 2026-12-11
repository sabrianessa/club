---
type: process
status: verified
verified_at: 2026-12-11
consumes: [../objects/scenes/intro-photo-scene.md, ../objects/assets/live-media-plates.md]
produces: [../objects/shell/crt-shell-hud.md, ../objects/scenes/home-vhs-carousel.md]
description: Text-free forward scroll glide into 4K CRT close-up, phosphor flash, 1400ms Preloader, and Home CRT unlock
---

# cold-open-to-crt

Guides a visitor from the text-free USTHB Auditorium sunset vista smoothly forward into the flickering CRT screen, through the 1400ms tick-bar Preloader, and into the interactive `CrtShell` + `HomeCarousel`.

## Input → Movement → Output

Takes vertical wheel, touch swipe, click, or `Enter`/`Space`/`ArrowDown` input on `/`. Exponentially damps `currentProgressRef` (`0 → 1`) while `IntroPhotoScene` glides straight onto `crtPivot` (`0.662, 0.486`), resolves into `uCrtCloseup` (`0.34 → 0.72`), and triggers the phosphor flash curtain (`>= 0.84`). Outputs `stage = 'preloader'` (1400ms `Preloader`) followed by `stage = 'ready'` mounting `CrtShell` HUD and `HomeCarousel`.

## Why this shape

Eliminating horizontal pointer shift prevents double-photo edge seams, and cross-resolving to a dedicated macro close-up CRT photo preserves bezel grain and Brain-Tree clarity at high zoom. `?autostart=1` bypasses this entire flow (`getInitialStage()`) so automated verification and returning deep links land directly inside `CrtShell`.

## Steps

1. On `/`, `getInitialStage()` returns `'cold-open'` unless `?autostart=1` or a non-root route is requested (`src/App.tsx:21-30`).
2. `ColdOpen` accumulates vertical wheel/touch input (`delta * 0.00085`) or activates `autoGlidingRef` on click/key/progress `> 0.78`, damping at rate `5.4` (`src/components/ColdOpen.tsx:41-134`).
3. `IntroPhotoScene` renders drifting clouds, green-masked tree leaf micro-motion, brownout Brain-Tree flicker, and the `uCrtCloseup` optical hand-off using `dollyProgressRef.current` (`src/components/IntroPhotoScene.tsx:152-279`).
4. When `computeIntroDollyState(p).isComplete` (`p >= 0.995`), `ColdOpen` fires `onEnter()` → `App` sets `stage = 'preloader'` (`src/components/ColdOpen.tsx:66-70`, `src/App.tsx:88-97`).
5. `Preloader` fills 92 dashed ticks over 1400ms (`280ms` reduced motion) and calls `onComplete()` → `stage = 'ready'` (`src/components/Preloader.tsx:16-45`, `src/App.tsx:99-101`).

## If you change this

- **Hits:** Landing-page scroll feel, 4K close-up blend alignment (`crtPivot` vs `macroPivot`), and `cold-open` → `preloader` → `ready` hand-off
- **Does not hit:** Deep-linked routes (`/profile`, `/news-watch`, `/work/:slug`, `/contact`) or `?autostart=1`

## Surfaces

| Surface | Role |
|---|---|
| First-time visitor on `/` | drives vertical scroll/click glide |
| Playwright verification (`?autostart=1`) | bypasses when testing internal routes |

## See

- Objects: [intro-photo-scene](../objects/scenes/intro-photo-scene.md), [crt-shell-hud](../objects/shell/crt-shell-hud.md), [home-vhs-carousel](../objects/scenes/home-vhs-carousel.md)
- Source: [`src/components/ColdOpen.tsx`](../../src/components/ColdOpen.tsx)
