---
type: process
status: verified
verified_at: 2026-12-11
consumes: [../objects/scenes/home-vhs-carousel.md, ../objects/shell/club-config.md]
produces: [../objects/views/case-study-track.md]
description: Center VHS focus/cassette pop -> magnetic oxide tape-ribbon screen cover -> /work/:slug pillar mount
---

# play-vhs-tape

Turns a click or `Enter` press on the centered core pillar VHS tape into a physical cassette eject and full-screen magnetic tape-ribbon cover transition before mounting `/work/:slug`.

## Input → Movement → Output

Accepts a center-tape canvas click, `[PLAY TAPE]` button click, or `Enter` key press on `/`. Sets `state.ejectingIndex` in Three.js (shooting the ribbed plastic cassette `+0.92` upward), pops the vertical dark magnetic ribbon (`pop`, `0–210ms`), expands it across 100% of the CRT viewport (`cover`, `210–590ms`), and invokes `onOpenTape(tape.slug)`. Outputs URL `/work/<slug>` with `CaseStudyView` mounted cleanly underneath.

## Why this shape

Hiding the WebGL unmount → DOM case-study mount behind an intentional analog magnetic-tape cover eliminates harsh single-frame flashes while giving each core ORSC pillar a physical VHS-insertion feel.

## Steps

1. Hovering the centered VHS (`abs(offset) < 0.35`) or focusing `[PLAY TAPE]` raises `cassetteTop` by `+0.36` and lifts the button cue (`src/components/HomeCarousel.tsx:444-465`, `src/components/HomeCarousel.tsx:522-566`).
2. Clicking the centered tape, clicking `data-testid="play-tape-button"`, or pressing `Enter` calls `triggerPlay()` (`src/components/HomeCarousel.tsx:263-273`).
3. `startMagneticTapeTransition()` guards against double-triggers via `isTransitioningRef`, sets `transitionPhase = 'pop'`, switches to `'cover'` at `210ms`, and calls `onOpenTape(tape.slug)` at `590ms` (`110ms` under reduced motion) (`src/components/HomeCarousel.tsx:69-101`).
4. `App.openTape(slug)` updates `activeTapeIndex`, pushes `/work/:slug` to History API, and mounts `CaseStudyView` (`src/App.tsx:79-86,166-173`).

## If you change this

- **Hits:** Home-to-pillar transition timing, `data-transition-phase` state, and URL routing into `CaseStudyView`
- **Does not hit:** `NewsWatchView`'s `Open Archive Tape` button (calls `onOpenTape` directly without the Home ribbon animation)

## Surfaces

| Surface | Role |
|---|---|
| Visitor on `/` | triggers via canvas click, `[PLAY TAPE]` button, or `Enter` |
| `src/App.tsx:79-86` | syncs `activeTapeIndex` and pushes `/work/:slug` |

## See

- Objects: [home-vhs-carousel](../objects/scenes/home-vhs-carousel.md), [case-study-track](../objects/views/case-study-track.md)
- Source: [`src/components/HomeCarousel.tsx`](../../src/components/HomeCarousel.tsx)
