---
type: object
cluster: views
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/components/CaseStudyView.tsx
description: Horizontal LTR case study track (/work/:slug) with Figma community cursors, 40/30/30 breakdown, interactive OR labs, and tick progress bar
---

# Case Study Track (`CaseStudyView` / `FocusAlgorithmLab`)

The `/work/:slug` pillar archive route (`HUD label: ARCHIVE`) presenting 6 horizontal panels on desktop (`md+`) with vertical-wheel-to-horizontal scroll translation, interactive Figma collaborator cursors, interactive OR simulations (`FocusAlgorithmLab`), click-to-zoom lightbox, and a full-width dashed-to-tick reading bar.

## Why this shape

Matches `arcmarumo.com`'s horizontal case-study track inside the CRT glass while falling back naturally to vertical scroll on `< 768px` mobile viewports. Resolving unknown slugs back to `config.tapes[0]` ensures deep links never crash even if an officer renames a slug in `club-config.json`.

## Shape

- 6 panels in order: `[THE BRIEF]`, `[01 · THE COMMUNITY]` (with clickable `communityHotspots` Figma cursors + zoom lightbox), `[02 · WHAT WE DO]` (40%/30%/30% `activities` + 4 `missionPillars`), `[03 · DEPARTMENTS & BOARD]` (`departments` + `officers`), `[FOCUS] PROJECT ARCHIVE` (`FocusAlgorithmLab`), and `[NEXT TAPE]` (`nextTapeSlug`). Citations: `src/components/CaseStudyView.tsx:363-664`
- `FocusAlgorithmLab` renders an interactive SVG Monte Carlo π estimator for `algorithmType === 'montecarlo'` (`orsc-hackathons`), an interactive 6-node A* USTHB→EMS routing graph for `algorithmType === 'routing'` (`orsc-projects`), and cover image + 3 `focusMetrics` for all other types (`overview`, `workshops`, plus ghost values `'knapsack'` / `'whale'`). Citations: `src/components/CaseStudyView.tsx:16-256`
- Desktop wheel handler converts `e.deltaY * 1.15` into `el.scrollLeft` and supports `ArrowLeft` / `ArrowRight` scrolling; reading progress drives 88-segment `buildTickBar()`. Citations: `src/components/CaseStudyView.tsx:299-346`, `src/components/CaseStudyView.tsx:668-692`

## Connected to

- **owns:** Horizontal scroll track, `FocusAlgorithmLab`, `activeHotspotId`, `zoomedImage` lightbox
- **owned-by:** [app-stage-router](../shell/app-stage-router.md) (`src/App.tsx:166-173`)
- **joins:** [club-config](../shell/club-config.md), [home-vhs-carousel](../scenes/home-vhs-carousel.md), [news-watch-globe](../scenes/news-watch-globe.md)
- **looks-like-but-is-not:** `ProfileView` — both display `config.departments`, but `CaseStudyView` renders them in a horizontal card grid while `ProfileView` renders an infinite vertical editorial list beside a 3D VHS

## If you change this

- **Hits:** Every pillar detail page (`/work/orsc-overview`, `/work/orsc-projects`, `/work/orsc-workshops`, `/work/orsc-hackathons`, `/work/orsc-community`), `[NEXT TAPE]` cycling, and interactive OR labs
- **Does not hit:** `HomeCarousel` 3D arc or `ProfileView`

## Surfaces

| Surface | Role |
|---|---|
| Visitor on `/work/:slug` | scrolls horizontally, clicks Figma hotspots, runs Monte Carlo/A* labs, zooms photo, loads next tape |
| `public/club-config.json` | supplies `tapes`, `communityHotspots`, `activities`, `missionPillars`, `departments`, `officers` |

## See

- Source: [`src/components/CaseStudyView.tsx`](../../../src/components/CaseStudyView.tsx)
