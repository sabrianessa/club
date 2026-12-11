---
type: object
cluster: assets
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/assets/images/usthb_auditorium_clean_master_1797012842053.jpg
description: Exact inventory of all 12 actively referenced image files across IntroPhotoScene, club-config.json, CaseStudyView, and ContactSplitCard
---

# Live Media Plates (`src/assets/images/` & `public/assets/aistudio/`)

The exact 12 image files currently loaded at runtime by the app across the 4-layer intro compositor, the 5 core VHS covers, the 10 News Watch cards, the Community Lab panel, and the Contact Split Card.

## Why this shape

Keeping a strict inventory of live image URLs prevents accidental deletion during cleanup and flags the exact dependency on `vite.config.ts`'s `copy-unbundled-src-assets` plugin for `/src/assets/images/...` paths.

## Shape

- **Intro 4-plate WebGL2 stack** (`src/components/IntroPhotoScene.tsx:9-14`):
  - `src/assets/images/usthb_auditorium_clean_master_1797012842053.jpg` (also reused by `orsc-community` tape & `n6` Career Panel in `public/club-config.json:141,259`)
  - `src/assets/images/usthb_auditorium_sky_clean_1797012842303.jpg`
  - `src/assets/images/usthb_auditorium_object_matte_1797012842711.jpg` (4-color segmentation matte: Blue=Sky, Red=Building+Lawn, Green=Trees, White=CRT)
  - `src/assets/images/usthb_crt_closeup_hd_1797012843065.jpg` (4K macro close-up CRT hand-off)
- **VHS & News Watch generated artwork** (`public/club-config.json:45,69,117,214,223,241,268,277,286,295` and `src/components/CaseStudyView.tsx:434,492`):
  - `src/assets/images/orsc_community_workshop_1796989350350.jpg`
  - `src/assets/images/vhs_intelliroute_art_1796989345537.jpg`
  - `src/assets/images/vhs_knapsack_art_1796989348491.jpg`
  - `src/assets/images/vhs_montecarlo_art_1796989348905.jpg`
  - `src/assets/images/vhs_whale_art_1796989348552.jpg`
- **Live static attachments in `public/assets/aistudio/`** (served at `/assets/aistudio/...`):
  - `public/assets/aistudio/beat0_faculty_crt_0eb5c24b.jpg` (`ContactSplitCard.tsx:70` & `n5` in `club-config.json:250`)
  - `public/assets/aistudio/beat2_community_whatwedo_08e000d8.jpg` (`orsc-workshops` & `n3` in `club-config.json:93,232`)
  - `public/assets/aistudio/ORSC_d2d78d2c.png` (36px official seal in `ContactSplitCard.tsx:318`)

## Connected to

- **owns:** All runtime photographic plates, VHS cover art, and official club seal
- **owned-by:** `src/assets/images/` (copied on build by `vite.config.ts:15-29`) and `public/assets/aistudio/`
- **joins:** [intro-photo-scene](../scenes/intro-photo-scene.md), [club-config](../shell/club-config.md), [case-study-track](../views/case-study-track.md), [contact-split-card](../views/contact-split-card.md), [build-toolchain](../shell/build-toolchain.md)
- **looks-like-but-is-not:** [leftover-and-ghosts](leftover-and-ghosts.md) — 10 other `.jpg` files in `src/assets/images/` are superseded and unreferenced

## If you change this

- **Hits:** Visual rendering in `IntroPhotoScene`, `HomeCarousel` / `ProfileView` VHS covers, `NewsWatchView` orbiting cards, `CaseStudyView` panels, and `ContactSplitCard` backdrop/seal
- **Does not hit:** `orscLogic.ts` unit tests or `tsc --noEmit` (string paths are not statically type-checked!)

## Surfaces

| Surface | Role |
|---|---|
| `IntroPhotoScene.tsx:9-14` | loads 4 intro textures via `THREE.TextureLoader` |
| `public/club-config.json` | maps string paths to `tapes[].coverImage` and `newsItems[].image` |
| `vite.config.ts:15-29` | copies `src/assets/` into `dist/src/assets/` during production builds |

## See

- Intro consumer: [`src/components/IntroPhotoScene.tsx`](../../../src/components/IntroPhotoScene.tsx)
- Config consumer: [`public/club-config.json`](../../../public/club-config.json)
