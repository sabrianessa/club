---
type: object
cluster: scenes
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/components/NewsWatchView.tsx
description: 3D wireframe globe with Algiers beacon, dual-pass NEWS WATCH equatorial cylinder, 10 orbiting raycast cards, and marquee ticker
---

# News Watch Globe (`NewsWatchView`)

The `/news-watch` Three.js scene featuring a rotating wireframe latitude/longitude globe with a USTHB Algiers coordinate beacon, a dual-pass equatorial `"NEWS WATCH"` cylinder ribbon, 10 perspective-orbiting 3D dispatch cards with click inspection drawer, and a bottom CSS marquee ticker.

## Why this shape

Separating the equatorial `"NEWS WATCH"` cylinder into an inner `BackSide` pass (`radius 2.3`, `opacity 0.14`, `renderOrder 1`) and outer `FrontSide` pass (`radius 2.34`, `opacity 0.96`, `renderOrder 3`) eliminates z-fighting and visual text collision between front and back letters seen on single `DoubleSide` cylinders.

## Shape

- Wireframe globe (`radius = 2.02`, 9 latitude rings, 18 meridians) + teal sphere beacon positioned at USTHB Algiers (`36.7°N, 3.18°E`). Citations: `src/components/NewsWatchView.tsx:70-120`
- Dual-pass `"NEWS WATCH"` cylinder textured by `createNewsWatchRibbonTexture()`. Citations: `src/components/NewsWatchView.tsx:122-152`
- 10 3D orbital cards (`PlaneGeometry(1.52, 1.02)`) painted via `paintNewsCard3DCanvas()` with pastel archival mat tints (`MAT_TINTS`), depth-faded as they orbit behind the globe, and raycast-clickable to open the inspection dialog (`selectedNews`) with `Open Archive Tape` → `onOpenTape(selectedNews.slug)`. Citations: `src/components/NewsWatchView.tsx:17`, `src/components/NewsWatchView.tsx:155-256`, `src/components/NewsWatchView.tsx:375-412`
- Bottom horizontal `.news-marquee-track` pauses on hover and disables under `prefers-reduced-motion`. Citations: `src/components/NewsWatchView.tsx:416-423`, `src/index.css:177-195,211-216`

## Connected to

- **owns:** Globe + ribbon + 10 orbiting card WebGL scene, `selectedNews` drawer, marquee ticker
- **owned-by:** [app-stage-router](../shell/app-stage-router.md) (`src/App.tsx:162-164`)
- **joins:** [club-config](../shell/club-config.md) (`config.newsItems`), [webgl-factory](webgl-factory.md) (`createNewsWatchRibbonTexture`, `paintNewsCard3DCanvas`), [case-study-track](../views/case-study-track.md) (via `onOpenTape`)
- **looks-like-but-is-not:** `HomeCarousel` — News Watch cards are flat 3D `PlaneGeometry` dispatches orbiting a sphere, not VHS slipcases

## If you change this

- **Hits:** `/news-watch` orbital card layout, click-to-inspect drawer, and `Open Archive Tape` link targets (`newsItems[].slug`)
- **Does not hit:** `HomeCarousel` tapes or `ProfileView` VHS box

## Surfaces

| Surface | Role |
|---|---|
| Visitor on `/news-watch` | hovers/clicks orbiting 3D cards and opens target pillar tapes |
| `public/club-config.json` | supplies `newsItems` array (images, dates, summaries, target pillar slugs) |

## See

- Source: [`src/components/NewsWatchView.tsx`](../../../src/components/NewsWatchView.tsx)
- Card/Ribbon painters: [`src/utils/webgl.ts`](../../../src/utils/webgl.ts)
