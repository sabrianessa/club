---
type: object
cluster: scenes
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/components/HomeCarousel.tsx
description: 3D curved VHS arc carousel for the 5 core ORSC pillars with cassette pop-up, [PLAY TAPE] cue, and magnetic ribbon transition
---

# Home VHS Carousel (`HomeCarousel`)

The `/` route Three.js curved-arc carousel displaying the 5 core ORSC pillars (`ORSC OVERVIEW`, `ORSC PROJECTS`, `ORSC WORKSHOPS`, `ORSC HACKATHONS`, `ORSC COMMUNITY`) as physically textured aged VHS slipcases with reactive cassette pop-up and a full-screen magnetic tape-ribbon transition.

## Why this shape

Mounts `WebGLRenderer` once (`useEffect(..., [startMagneticTapeTransition])`) with all animation state inside closure refs (zero 60Hz React `setState`), matching `arcmarumo.com`'s tactile VHS arc while remaining responsive under CPU Software-WebGL via `scheduleAfterDraw`.

## Shape

- Uses `computeArcCardTransform()`, `shortestCircularOffset()`, `wrapIndex()`, and `expDamp(..., 8, dt)` to arrange all `tapes` in a circular 3D fan with GSAP `power3.out` (`650ms`) snap-to-nearest. Citations: `src/components/HomeCarousel.tsx:222-261`, `src/components/HomeCarousel.tsx:419-468`
- Raycasts against simplified `hitProxy` meshes (`40ms` throttled on hover) to update floating `[SCROLL/DRAG]` / `[PLAY TAPE]` cursor cue and bottom reactive `[PLAY TAPE]` button (`data-testid="play-tape-button"`). Citations: `src/components/HomeCarousel.tsx:307-328`, `src/components/HomeCarousel.tsx:522-566`
- Ribbed black plastic cassette top (`REST_CASSETTE_Y = 3.04 * 0.5 - 0.16`) pops `+0.15` when centered, `+0.36` on focus/hover, and `+0.92` during eject. Citations: `src/components/HomeCarousel.tsx:409`, `src/components/HomeCarousel.tsx:450-465`
- Clicking centered tape / `[PLAY TAPE]` / Enter runs `startMagneticTapeTransition()` (`pop` at 0ms → `cover` at 210ms → `onOpenTape(slug)` at 590ms; 110ms under reduced motion). Citations: `src/components/HomeCarousel.tsx:69-101`, `src/components/HomeCarousel.tsx:611-669`

## Connected to

- **owns:** Home WebGL scene, raycaster, GSAP snap tween, `playingTape` / `transitionPhase` ribbon overlay
- **owned-by:** [app-stage-router](../shell/app-stage-router.md) (`src/App.tsx:151-158`)
- **joins:** [club-config](../shell/club-config.md) (`config.tapes`), [webgl-factory](webgl-factory.md) (`paintVHSSleeveCanvas`, `createCompositeVHSTapeMesh`), [case-study-track](../views/case-study-track.md) (via `onOpenTape`)
- **looks-like-but-is-not:** `ProfileView`'s single 3D VHS box — Home mounts one mesh per pillar tape in an arc; Profile mounts one rotating hero VHS with back cover

## If you change this

- **Hits:** Home carousel navigation (wheel, drag, arrows, keyboard), `[PLAY TAPE]` transition timing into `/work/:slug`, and `activeIndex` synced to `CrtShell`'s bottom-center metadata slot
- **Does not hit:** `NewsWatchView` orbiting cards or `ProfileView` VHS box

## Surfaces

| Surface | Role |
|---|---|
| Visitor on `/` | drags, wheels, clicks left/right buttons, presses ArrowLeft/ArrowRight/Enter, or clicks `[PLAY TAPE]` |
| `src/App.tsx:108-129` | reads `activeTapeIndex` for bottom HUD summary |
| `src/utils/webgl.ts` | generates weathered slipcase CanvasTextures & 3D VHS meshes |

## See

- Source: [`src/components/HomeCarousel.tsx`](../../../src/components/HomeCarousel.tsx)
- Arc math: [`src/utils/orscLogic.ts`](../../../src/utils/orscLogic.ts)
