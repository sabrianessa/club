---
type: object
cluster: scenes
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/components/IntroPhotoScene.tsx
description: Text-free WebGL2 photographic intro with 4-color object matte, tree micro-flutter, low-power CRT flicker, and 4K macro close-up glide
---

# Intro Photo Scene (`ColdOpen` + `IntroPhotoScene`)

The pure text-free opening viewport (`ColdOpen.tsx`) wrapping a custom GLSL WebGL2 compositor (`IntroPhotoScene.tsx`) that renders the cleaned USTHB Auditorium sunset vista, drifting clouds, outer-canopy leaf micro-motion, low-voltage CRT Brain-Tree flicker, and a seamless forward-in optical glide into a macro close-up CRT photo.

## Why this shape

Eliminates horizontal mouse-shift parallax (which created double-photo seams) and avoids low-resolution digital zoom by cross-resolving (`glide 0.34 → 0.72`) from the wide master vista onto a dedicated razor-sharp close-up CRT photograph (`uCrtCloseup`). Textures use `THREE.NoColorSpace` so the raw `ShaderMaterial` preserves exact sRGB golden-hour exposure without double-darkening gamma.

## Shape

- 4 live plates loaded via `INTRO_ASSETS`: `master` (`usthb_auditorium_clean_master`), `skyPlate` (`usthb_auditorium_sky_clean`), `matte` (`usthb_auditorium_object_matte`), `crtCloseup` (`usthb_crt_closeup_hd`). Citations: `src/components/IntroPhotoScene.tsx:9-14`, `src/components/IntroPhotoScene.tsx:324-339`
- 4-color matte decoder: Blue = sky clouds (`maskSky`), Green = trees/bushes ONLY (`maskTrees`), White = CRT monitor (`maskCrt`), Red = solid Auditorium + short grass lawn (locked 100% static). Citations: `src/components/IntroPhotoScene.tsx:116-132`, `src/components/IntroPhotoScene.tsx:196-225`
- Forward-in glide pivots strictly onto `crtPivot = vec2(0.662, 0.486)` (no `uPointer` horizontal shift) and hands off to `uCrtCloseup` (`macroPivot = vec2(0.50, 0.515)`). Citations: `src/components/IntroPhotoScene.tsx:161-170`, `src/components/IntroPhotoScene.tsx:248-271`
- Low-voltage failing-power flicker (`computePowerFlicker` + `applyCrtLogoFlicker` + brownout horizontal sync jitter) isolates cyan/white Brain-Tree pixels while excluding warm beige bezel pixels. Citations: `src/components/IntroPhotoScene.tsx:90-114`, `src/components/IntroPhotoScene.tsx:135-150`, `src/components/IntroPhotoScene.tsx:230-240`
- `ColdOpen` accumulates vertical wheel/touch/click/Enter/ArrowDown input with exponential damping (`5.4`), auto-completes past `0.78`, flashes the phosphor curtain past `0.84`, and calls `onEnter()` at `>= 0.995`. Citations: `src/components/ColdOpen.tsx:46-70`, `src/components/ColdOpen.tsx:90-153`

## Connected to

- **owns:** Intro WebGL2 renderer, GLSL compositor, scroll/touch/click dolly state
- **owned-by:** [app-stage-router](../shell/app-stage-router.md) (rendered only while `stage === 'cold-open'`)
- **joins:** [live-media-plates](../assets/live-media-plates.md), [webgl-factory](webgl-factory.md) (`detectSoftwareGl`, `scheduleAfterDraw`)
- **looks-like-but-is-not:** `ContactSplitCard`'s Faculty of Mathematics courtyard photo (`beat0_faculty_crt`) or the 10 leftover wind-frame images in `src/assets/images/`

## If you change this

- **Hits:** First-paint landing experience on `/`, `ColdOpen` → `Preloader` transition timing, and Software-WebGL frame pacing on `/`
- **Does not hit:** `CrtShell`, `HomeCarousel`, `ProfileView`, `NewsWatchView`, or any `?autostart=1` route

## Surfaces

| Surface | Role |
|---|---|
| Landing visitor (`/`) | scrolls vertically, swipes, clicks, or presses Enter/ArrowDown |
| `src/utils/orscLogic.ts:244-285` | supplies `computeIntroDollyState` (`crtFlashOpacity`, `isComplete`) and `expDamp` |
| `src/assets/images/usthb_*` | provides the 4 live photographic plates |

## See

- Compositor: [`src/components/IntroPhotoScene.tsx`](../../../src/components/IntroPhotoScene.tsx)
- Wrapper: [`src/components/ColdOpen.tsx`](../../../src/components/ColdOpen.tsx)
