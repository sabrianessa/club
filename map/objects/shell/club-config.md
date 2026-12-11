---
type: object
cluster: shell
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: public/club-config.json
description: Runtime-editable JSON configuration, TypeScript ClubConfig contract, and safe fallback normalizer
---

# Club Config (`public/club-config.json` / `ClubConfig`)

The single runtime-editable JSON store (`public/club-config.json`) typed by `ClubConfig` (`src/types/orsc.ts`) and sanitized by `normalizeClubConfig()` (`src/utils/orscLogic.ts`) that drives all club text, 5 core VHS pillars, departments, officers, recruitment state, and 10 News Watch items.

## Why this shape

ORSC officers need to update member counts, executive board names, recruitment open/closed status, and news items on a static host without touching TypeScript or rebuilding Vite. Embedding `public/club-config.json` at build time AND fetching `/club-config.json` with `cache: 'no-cache'` at runtime ensures instant first paint plus zero-rebuild live updates.

## Shape

- Top-level keys in `ClubConfig`: `club`, `recruitment`, `stats`, `tapes` (5 core pillars: `orsc-overview`, `orsc-projects`, `orsc-workshops`, `orsc-hackathons`, `orsc-community`), `communityHotspots`, `activities` (40%/30%/30%), `missionPillars`, `departments` (HR, DCM, ER, DPA), `achievements`, `history`, `officers`, `newsItems` (10 items). Citations: `src/types/orsc.ts:109-122`, `public/club-config.json:1-300`
- Every `tapes[i].nextTapeSlug` and `newsItems[j].slug` MUST match one of the 5 live `tapes[].slug` entries so navigation never lands on a fallback mismatch. Citations: `public/club-config.json:33-153`, `public/club-config.json:207-298`
- `recruitment.isOpen` (default `false`) switches `ContactSplitCard` between the application form and the closed notification form. Citations: `public/club-config.json:19-26`, `src/components/ContactSplitCard.tsx:26`
- Ghost field note: `recruitment.formUrl` (`public/club-config.json:23`) and `algorithmType: 'knapsack' | 'whale'` (`src/types/orsc.ts:56`) exist in the schema but are not branched on in live components.

## Connected to

- **owns:** Club identity, 5 core pillar tapes, 10 news dispatches, recruitment toggle, department/officer tables
- **owned-by:** `public/club-config.json` (data) and `src/types/orsc.ts` (type contract)
- **joins:** [app-stage-router](app-stage-router.md), [home-vhs-carousel](../scenes/home-vhs-carousel.md), [profile-vhs-stage](../scenes/profile-vhs-stage.md), [news-watch-globe](../scenes/news-watch-globe.md), [case-study-track](../views/case-study-track.md), [contact-split-card](../views/contact-split-card.md)
- **looks-like-but-is-not:** `public/assets/aistudio/club-config_cd28f127.json` — that file is an unreferenced leftover attachment from turn 1

## If you change this

- **Hits:** All 4 CRT routes (`HomeCarousel` tape count/covers, `ProfileView` bio/lists/back-cover texture, `NewsWatchView` 10 3D cards, `CaseStudyView` briefs/labs, `ContactSplitCard` form mode) and `CrtShell` header/email links
- **Does not hit:** `ColdOpen` / `IntroPhotoScene` (text-free photographic intro ignores `config` at runtime)

## Surfaces

| Surface | Role |
|---|---|
| Club Officers (static host) | edits `public/club-config.json` directly |
| `src/App.tsx:2,45-60` | embeds fallback + fetches `/club-config.json` at runtime |
| `src/utils/orscLogic.ts:287-323` | normalizes partial JSON safely |

## See

- Source: [`public/club-config.json`](../../../public/club-config.json)
- Schema: [`src/types/orsc.ts`](../../../src/types/orsc.ts)
- Normalizer: [`src/utils/orscLogic.ts`](../../../src/utils/orscLogic.ts)
