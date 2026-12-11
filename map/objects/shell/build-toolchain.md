---
type: object
cluster: shell
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: vite.config.ts
description: Vite 8 + Tailwind v4 build config, custom unbundled asset copier, and package.json dependency audit
---

# Build Toolchain (`vite.config.ts` / `package.json`)

The Vite 8 + React 19 + Tailwind CSS v4 build setup, including a load-bearing `closeBundle` plugin that copies `src/assets/` into `dist/src/assets/` so root-relative image URLs survive production builds.

## Why this shape

Generated and runtime-configured image paths use root-relative `/src/assets/images/...` strings inside `public/club-config.json` and `IntroPhotoScene.tsx`. Without the `copy-unbundled-src-assets` Vite plugin, `vite build` would omit those unimported string paths from `dist/` and break images in production.

## Shape

- Dev server runs on port `3000` (`0.0.0.0`); HMR and file watching disable automatically when `DISABLE_HMR=true`. Citations: `package.json:7`, `vite.config.ts:36-42`
- `copy-unbundled-src-assets` copies `src/assets/` → `dist/src/assets/` during `vite build`. Citations: `vite.config.ts:15-29`
- Active runtime deps: `react`, `react-dom`, `three`, `gsap`, `lucide-react`, `@tailwindcss/vite`, `tailwindcss`, `vite`. Citations: `package.json:13-28`
- Ghost deps in `package.json` (installed, zero `src/` imports): `@google/genai`, `express`, `dotenv`, `lenis`, `motion`. Citations: `package.json:14,18-19,21,23`
- HTML metadata synced with `metadata.json` (`ORSC ©'26 — Operations Research Society Club · USTHB`) and loads Google Fonts (`Playfair Display`, `DM Sans`, `JetBrains Mono`). Citations: `index.html:1-20`, `metadata.json:1-6`

## Connected to

- **owns:** `npm run dev`, `npm run build`, `npm run lint` (`tsc --noEmit`), production `dist/src/assets/` copy
- **owned-by:** Repository root config files
- **joins:** [live-media-plates](../assets/live-media-plates.md), [leftover-and-ghosts](../assets/leftover-and-ghosts.md)
- **looks-like-but-is-not:** Full-stack Express server — `express` is installed in `package.json` but there is no `server.ts`; this is a pure static SPA

## If you change this

- **Hits:** Production asset resolution for every `/src/assets/images/...` path (`IntroPhotoScene`, `HomeCarousel`, `ProfileView`, `NewsWatchView`, `CaseStudyView`) and dev server port/HMR behavior
- **Does not hit:** `public/club-config.json` runtime schema (Vite copies `public/` to `dist/` natively)

## Surfaces

| Surface | Role |
|---|---|
| `vite build` / `npm run build` | executes `vite.config.ts` and copies `src/assets/` |
| `npm run lint` | runs `tsc --noEmit` against `tsconfig.json` |
| AI Studio host | injects `DISABLE_HMR=true` and serves port 3000 |

## See

- Source: [`vite.config.ts`](../../../vite.config.ts)
- Manifest: [`package.json`](../../../package.json)
- HTML entry: [`index.html`](../../../index.html)
- Metadata: [`metadata.json`](../../../metadata.json)
