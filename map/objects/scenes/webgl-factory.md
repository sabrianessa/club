---
type: object
cluster: scenes
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/utils/webgl.ts
description: Shared WebGL2 Software-GL detector/pacer, aged cardboard PBR maps, composite 3D VHS mesh builder, and CanvasTexture painters
---

# WebGL Factory (`src/utils/webgl.ts`)

Shared utility module supplying CPU Software-WebGL detection (`detectSoftwareGl`), `fenceSync`-based frame pacing (`scheduleAfterDraw`), procedural aged cardboard bump & roughness maps, composite 3D VHS slipcase + ribbed plastic cassette geometry (`createCompositeVHSTapeMesh`), and 2D CanvasTexture painters for VHS covers, spines, back covers, News Watch ribbons, and 3D news cards.

## Why this shape

Centralizes GPU/CPU stability guardrails and physical VHS material craft in one module so all four WebGL scenes obey identical software-renderer budgets and share cached procedural textures (`sharedPaperBump`, `sharedPaperRoughness`) instead of regenerating noise per tape.

## Shape

- `detectSoftwareGl()` probes `WEBGL_debug_renderer_info` once, loses the probe context immediately, and matches `SwiftShader|llvmpipe|softpipe|Software|Basic Render`. Citations: `src/utils/webgl.ts:12-30`
- `scheduleAfterDraw()` uses WebGL2 `fenceSync` + `80ms` post-signal yield so CPU rendering never freezes headless browsers or input events. Citations: `src/utils/webgl.ts:35-57`
- `getCardboardBumpTexture()` & `getCardboardRoughnessTexture()` generate cached 256×256 procedural fiber grain + burnished handling sheen maps. Citations: `src/utils/webgl.ts:62-131`
- `paintVHSSleeveCanvas()` draws 640×960 archival slipcases (`ORSC Home Video`, framed cover crop, solid+outlined serif title, VHS/year/globe footer) plus a deterministic 4-stage aged cardboard patina pass (ring wear, spine crease, frayed edges/rubbed corners, scuffs/dust). Citations: `src/utils/webgl.ts:219-435`
- `createCompositeVHSTapeMesh()` builds a `2.02 × 3.04 × 0.28` slipcase with a tucked ribbed black plastic VHS cassette (`cassetteTop` resting at `y = 3.04 * 0.5 - 0.16 = 1.36`) and an invisible raycast `hitProxy`. Citations: `src/utils/webgl.ts:609-751`
- `createNewsWatchRibbonTexture()` and `paintNewsCard3DCanvas()` paint 2048×256 transparent serif ribbon and 512×340 matted editorial cards. Citations: `src/utils/webgl.ts:757-853`

## Connected to

- **owns:** All procedural VHS/cardboard PBR textures, composite VHS mesh geometry, and Software-WebGL pacing
- **owned-by:** `src/utils/webgl.ts`
- **joins:** [intro-photo-scene](intro-photo-scene.md), [home-vhs-carousel](home-vhs-carousel.md), [profile-vhs-stage](profile-vhs-stage.md), [news-watch-globe](news-watch-globe.md)
- **looks-like-but-is-not:** `src/utils/orscLogic.ts` — `webgl.ts` requires browser DOM/WebGL2 APIs and is NOT imported by `node:test`

## If you change this

- **Hits:** Every VHS slipcase appearance & cassette resting height (`REST_CASSETTE_Y = 3.04 * 0.5 - 0.16` in both `HomeCarousel.tsx` and `ProfileView.tsx`), News Watch ribbon/card legibility, and Software-WebGL stability across all 4 scenes
- **Does not hit:** Pure math unit tests (`orscLogic.test.ts`), `CaseStudyView`, or `ContactSplitCard`

## Surfaces

| Surface | Role |
|---|---|
| `HomeCarousel`, `ProfileView` | consume `createCompositeVHSTapeMesh`, `paintVHSSleeveCanvas`, `createVHSSpineTexture`, `createVHSBackCoverTexture` |
| `NewsWatchView` | consumes `createNewsWatchRibbonTexture`, `paintNewsCard3DCanvas` |
| `IntroPhotoScene`, `ColdOpen`, all 3D views | consume `detectSoftwareGl`, `scheduleAfterDraw` |

## See

- Source: [`src/utils/webgl.ts`](../../../src/utils/webgl.ts)
