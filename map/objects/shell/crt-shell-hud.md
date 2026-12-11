---
type: object
cluster: shell
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/components/CrtShell.tsx
description: Persistent CRT bezel/glass shell, arcmarumo.com HUD, Preloader tick bar, and BrainTreeMark SVG
---

# CRT Shell & HUD (`CrtShell`, `Preloader`, `BrainTreeMark`)

The persistent rounded CRT bezel, phosphor scanline/vignette/glare overlays, top/bottom monospace HUD (`CrtShell.tsx`), 1400ms dashed-to-tick boot loader (`Preloader.tsx`), and geometric Brain-Tree emblem (`BrainTreeMark.tsx`).

## Why this shape

Matches `arcmarumo.com`'s framing where every internal route sits inside one continuous curved CRT screen with zero page reload flicker. Scanline, vignette, and glare overlays use `pointer-events: none` and CSS gradients (never `backdrop-filter` over WebGL) so software-WebGL frames stay fast and pointer raycasting on inner canvases works unobstructed.

## Shape

- Outer `.crt-outer-frame` + `.tv-glass` (`border-radius: 28px`, `.is-bw` grayscale filter) + `.crt-scanlines` (`z-40`), `.crt-vignette` (`z-41`), `.crt-glare` (`z-42`). Citations: `src/index.css:65-172`, `src/components/CrtShell.tsx:89-95`, `src/components/CrtShell.tsx:263-266`
- Top HUD: left active route (`≡ HOME|PROFILE|NEWS WATCH|CONTACT|ARCHIVE`) + live `00:00:00` session timer; center `BrainTreeMark` (white) + `ORSC` + `YEAR 2026`; right inline desktop nav (`PROFILE`, `NEWS WATCH`, `CONTACT`) and mobile `< 768px` drawer. Citations: `src/components/CrtShell.tsx:97-208`
- Bottom HUD: left `Africa/Algiers` `HH:MM CET` clock + `B&W [OFF|ON]` 250ms scramble switch; optional center slot (`bottomCenterSlot`, used by Home); right `SOURCE: <OS>` + `EMAIL` mailto link. Citations: `src/components/CrtShell.tsx:57-76`, `src/components/CrtShell.tsx:216-261`
- `Preloader` runs 1400ms cubic ease-out (`280ms` when `prefers-reduced-motion`) over 92 tick segments (`buildTickBar`) before firing `onComplete`. Citations: `src/components/Preloader.tsx:13-83`
- `BrainTreeMark` renders strictly white, teal, or crt-glow SVG paths (never red). Citations: `src/components/BrainTreeMark.tsx:13-30`

## Connected to

- **owns:** Persistent header/footer HUD, `bwMode` CSS filter, Algiers clock & session timer, mobile nav drawer
- **owned-by:** [app-stage-router](app-stage-router.md) (`src/App.tsx:140-178`)
- **joins:** [club-config](club-config.md) (`shortName`, `year`, `email`)
- **looks-like-but-is-not:** The physical beige CRT monitor rendered inside `IntroPhotoScene` — that CRT is photographic WebGL2, while `CrtShell` is the interior screen frame after entering

## If you change this

- **Hits:** All 4 internal routes' available inner viewport (`<main className="flex-1 min-h-0">`), `B&W` global grayscale toggle, and mobile navigation menu
- **Does not hit:** `ColdOpen` / `IntroPhotoScene` (mounted outside `CrtShell` while `stage === 'cold-open'`)

## Surfaces

| Surface | Role |
|---|---|
| `src/App.tsx:139-179` | mounts `CrtShell` with `showHud={stage === 'ready'}` |
| `src/index.css:65-172` | styles CRT bezel, scanlines, vignette, glare, `.is-bw` |
| `src/utils/orscLogic.ts` | provides `formatSessionTimer`, `formatAlgiersClock`, `detectSourceOS`, `computeScrambleText`, `buildTickBar`, `routeToHudLabel` |

## See

- Source: [`src/components/CrtShell.tsx`](../../../src/components/CrtShell.tsx)
- Preloader: [`src/components/Preloader.tsx`](../../../src/components/Preloader.tsx)
- Emblem: [`src/components/BrainTreeMark.tsx`](../../../src/components/BrainTreeMark.tsx)
- Styles: [`src/index.css`](../../../src/index.css)
