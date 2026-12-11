---
type: process
status: verified
verified_at: 2026-12-11
consumes: [../objects/shell/club-config.md, ../objects/assets/live-media-plates.md]
produces: [../objects/shell/club-config.md]
description: Zero-rebuild workflow for ORSC officers updating copy, recruitment toggle, officers, or news in public/club-config.json
---

# update-club-content

Updates ORSC club data, officer names, member counts, recruitment open/closed status, or News Watch dispatches by editing only `public/club-config.json`.

## Input → Movement → Output

Takes new club metadata, recruitment status, or news entries from ORSC officers. Edits `public/club-config.json` while keeping every `tapes[].nextTapeSlug` and `newsItems[].slug` aligned with the 5 core pillar slugs and verifying every image path exists on disk. Outputs an immediately live config read at runtime via `fetch('/club-config.json', { cache: 'no-cache' })`.

## Why this shape

Decouples recurring semester updates (new executive board, IceBreaker dates, recruitment cycle flips) from React/WebGL source code so officers cannot break shaders or TypeScript builds when updating content.

## Steps

1. Edit `public/club-config.json` (NEVER `public/assets/aistudio/club-config_cd28f127.json`).
2. Keep `tapes` scoped to the core ORSC pillars (`orsc-overview`, `orsc-projects`, `orsc-workshops`, `orsc-hackathons`, `orsc-community`) and verify every `nextTapeSlug` and `newsItems[].slug` points to a valid `tapes[].slug` (`public/club-config.json:32-153,207-298`).
3. Verify every `coverImage` and `newsItems[].image` path resolves under `src/assets/images/` or `public/assets/aistudio/` (`public/club-config.json`).
4. Flip `recruitment.isOpen` (`true` / `false`) to toggle the live `ContactSplitCard` application form and `ProfileView` VHS back-cover sticker (`public/club-config.json:20`, `src/components/ContactSplitCard.tsx:26`, `src/utils/webgl.ts:565-567`).
5. Validate JSON & app integrity: run `npx --yes tsx --test src/utils/orscLogic.test.ts` and `npm run build` if committing to the repository.

## If you change this

- **Hits:** All 4 CRT routes (`HomeCarousel`, `ProfileView`, `NewsWatchView`, `CaseStudyView`, `ContactSplitCard`) and `CrtShell` email/year HUD
- **Does not hit:** `ColdOpen` / `IntroPhotoScene` or `src/utils/webgl.ts` geometry

## Surfaces

| Surface | Role |
|---|---|
| ORSC Officers / Maintainers | edits `public/club-config.json` |
| `hydrate-club-config` | loads updated file on next browser refresh |

## See

- Objects: [club-config](../objects/shell/club-config.md), [live-media-plates](../objects/assets/live-media-plates.md)
- Source: [`public/club-config.json`](../../public/club-config.json)
