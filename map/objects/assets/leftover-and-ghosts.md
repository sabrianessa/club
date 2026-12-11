---
type: object
cluster: assets
universe: leftover
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/assets/images/intro_wind_frame_1_1797009350046.jpg
description: Complete audit of leftover media/attachments, empty folders, ghost npm dependencies, and unused schema fields/props
---

# Leftover Assets & Ghost Symbols (`leftover` + `ghost`)

Explicit catalog of every unreferenced asset, empty folder, unused npm package, unused CSS rule, and unwired schema field across the repo so later agents never implement against dead paths or accidentally break live files during cleanup.

## Why this shape

Rapid visual iterations leave superseded images and prototype props behind; documenting them in one dedicated card separates `live` from `leftover`/`ghost` without deleting user-uploaded attachments prematurely.

## Shape

- **Leftover images in `src/assets/images/` (10 files, zero code/config refs — safe to archive/remove):**
  - `intro_scene_cutout_matte_1797009352991.jpg`, `intro_sky_clean_plate_1797009350393.jpg`, `intro_wind_frame_1_1797009350046.jpg`, `intro_wind_frame_2_1797009351092.jpg`, `intro_wind_frame_3_1797009349825.jpg`, `intro_wind_frame_4_1797009351118.jpg`
  - `usthb_auditorium_sunset_1796989495459.jpg`, `usthb_auditorium_tree_breeze_1_1797012843172.jpg`, `usthb_auditorium_tree_breeze_2_1797012842165.jpg`, `usthb_clouds_panorama_1796997460905.jpg`, `usthb_intro_vista_wide_1796997459651.jpg`
- **Leftover original prompt attachments in `public/assets/aistudio/` (reference only, NOT wired at runtime):**
  - Markdown specs (`00_AI_STUDIO_MASTER_PROMPT_f0d63cb9.md` .. `05_ORSC_VISUAL_STORYBOARD_9fe043d3.md`), `club-config_cd28f127.json`, `beat1_arcmarumo_carousel_d2a0c007.jpg`, `beat3_join_splitcard_0f01e09f.jpg`, `beat5_horizontal_case_9c7a3f1e.jpg`, `beat7_profile_scroll_motion_e14059c2.jpg`, `beat8_news_watch_af787ae2.jpg`, `images__1__ff782cd6.jpg`
- **Leftover empty directories:** `scripts/` and `public/assets/intro-nb3/`
- **Leftover CSS & test-only dolly fields:** `.intro-cloud-strip` (`src/index.css:46-59`) is unused in TSX; `IntroDollyState` plane fields (`skyScale`, `vistaScale`, `grassPartSpread`, `menuOpacity` in `src/utils/orscLogic.ts:220-285`) are only asserted by `src/utils/orscLogic.test.ts` (live `ColdOpen` only reads `crtFlashOpacity` & `isComplete`).
- **Ghost npm packages (`package.json` — zero `src/` imports):** `@google/genai`, `express`, `dotenv`, `lenis`, `motion`. Citations: `package.json:14,18-19,21,23`
- **Ghost schema/prop fields (typed, not wired in runtime UI):** `RecruitmentConfig.formUrl` (`src/types/orsc.ts:23`), `TapeProject.algorithmType` values `'knapsack' | 'whale'` (`src/types/orsc.ts:56`), `ColdOpenProps.config` (`src/components/ColdOpen.tsx:9`), `handleColdOpenEnter(memberHandle?)` (`src/App.tsx:88`).

## Connected to

- **owns:** Nothing live
- **owned-by:** Historical build iterations & initial prompt attachments
- **joins:** [build-toolchain](../shell/build-toolchain.md), [live-media-plates](live-media-plates.md)
- **looks-like-but-is-not:** [live-media-plates](live-media-plates.md) — `beat0_faculty_crt`, `beat2_community_whatwedo`, and `ORSC_d2d78d2c.png` inside `public/assets/aistudio/` ARE live; do not wipe the whole folder

## If you change this

- **Hits:** Only bundle/dist size if removing the 10 leftover `src/assets/images/*` files (since `vite.config.ts:15-29` copies all of `src/assets/` to `dist/src/assets/`); removing `IntroDollyState` fields WOULD break test #12 in `src/utils/orscLogic.test.ts`
- **Does not hit:** Any rendered route or WebGL scene

## Surfaces

| Surface | Role |
|---|---|
| `vite.config.ts:23-27` | currently copies leftover `src/assets/images/*` into `dist/` too |
| `src/utils/orscLogic.test.ts` | exercises `computeIntroDollyState` fields |

## See

- Build manifest: [`package.json`](../../../package.json)
- Styles: [`src/index.css`](../../../src/index.css)
- Types: [`src/types/orsc.ts`](../../../src/types/orsc.ts)
