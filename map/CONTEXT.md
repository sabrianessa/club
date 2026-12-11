# ORSC System Map — How to Walk

This map covers the entire repository as an edit graph without moving or duplicating runtime files. Source files in `src/` and `public/club-config.json` remain the sole source of truth.

## Universes

| Universe | Meaning | Rule for agents |
|---|---|---|
| `live` | Active in the running Vite + React + WebGL2 app | Implement, cite, and test against these |
| `leftover` | Present on disk from earlier iterations or source attachments, not on the main runtime path | Do not build new features on these; check referrers before deleting |
| `ghost` | Installed in `package.json`, typed in `src/types/orsc.ts`, or parameterized in props, but not wired in runtime code | Do not assume these execute or carry state |

## Whole-repository classification (Inventory Slice 0)

| Area | Role | Universe | Owning card |
|---|---|---|---|
| `AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, `map/` | Catalog & Contract | `live` | [map/AGENTS.md](AGENTS.md) |
| `src/App.tsx`, `src/main.tsx`, `src/utils/orscLogic.ts` | Live Code (Routing & Pure Logic) | `live` | [app-stage-router](objects/shell/app-stage-router.md) |
| `public/club-config.json`, `src/types/orsc.ts` | Factory Data & Schema | `live` | [club-config](objects/shell/club-config.md) |
| `src/components/CrtShell.tsx`, `Preloader.tsx`, `BrainTreeMark.tsx`, `src/index.css` | Live Code (Shell Chrome) | `live` | [crt-shell-hud](objects/shell/crt-shell-hud.md) |
| `src/components/ColdOpen.tsx`, `IntroPhotoScene.tsx` | Live Code (Intro Shader) | `live` | [intro-photo-scene](objects/scenes/intro-photo-scene.md) |
| `src/components/HomeCarousel.tsx`, `ProfileView.tsx`, `NewsWatchView.tsx`, `src/utils/webgl.ts` | Live Code (3D WebGL Scenes) | `live` | [objects/scenes/_index.md](objects/scenes/_index.md) |
| `src/components/CaseStudyView.tsx`, `ContactSplitCard.tsx` | Live Code (Interactive Routes) | `live` | [objects/views/_index.md](objects/views/_index.md) |
| `vite.config.ts`, `package.json`, `index.html`, `metadata.json`, `tsconfig.json` | Factory Config (with ghost deps) | `live` + `ghost` | [build-toolchain](objects/shell/build-toolchain.md) |
| 12 live image files in `src/assets/images/` & `public/assets/aistudio/` | Live Media | `live` | [live-media-plates](objects/assets/live-media-plates.md) |
| 10 superseded intro images, 11 original prompt/mockup attachments, empty `scripts/` & `public/assets/intro-nb3/` | Dead / Superseded / Reference | `leftover` + `ghost` | [leftover-and-ghosts](objects/assets/leftover-and-ghosts.md) |

## Walking rule & budget

1. Start at [`AGENTS.md`](../AGENTS.md) → [`map/AGENTS.md`](AGENTS.md) → one `_index.md` → one card → the cited source file.
2. Never bulk-load all of `objects/`. Entry file + hub + one card stays well under 8,000 tokens.
3. After editing any card, regenerate indexes with `python3 -I map/_tools/index.py map/objects/shell map/objects/scenes map/objects/views map/objects/assets map/processes` and verify links with `python3 -I map/_tools/links.py . --skip public`.
