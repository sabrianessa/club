---
type: object
cluster: scenes
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/components/ProfileView.tsx
description: Infinite-loop Profile editorial page paired with a 3D VHS box that glides into a clear left lane while writing shifts right
---

# Profile VHS Stage (`ProfileView`)

The `/profile` route combining a triplicated infinite-scroll editorial typography layer (`config.club.bio`, `stats`, `[DEPARTMENTS]`, `[ACHIEVEMENTS]`, `[HISTORY]`, `[SOCIALS]`) with a WebGL2 3D VHS box (`ORSC · Home Video` spine + `Now Playing` back cover) that glides into a dedicated left stage lane while the text reacts smoothly rightward so writing is never blocked.

## Why this shape

Earlier iterations zoomed the 3D VHS over the center of the text, obscuring `[DEPARTMENTS]` and `[ACHIEVEMENTS]`. Computing `posX = -visHalfW * 0.62 * currentDepth` dynamically from Three.js camera projection math guarantees the rotating VHS stays within ~5%–33% of viewport width on desktop while `paddingLeft` shifts the writing cleanly past ~40% (`activeFocus = tapePulled ? 1 : scrollDepth`).

## Shape

- Triplicated content blocks loop seamlessly when `scrollTop >= singleBlockH * 2`; `scrollDepth` derives from `Math.sin(cyclePos * Math.PI) * 1.45` clamped `[0, 1]`. Citations: `src/components/ProfileView.tsx:48-69`, `src/components/ProfileView.tsx:403-405`
- Single 3D VHS uses `config.tapes[0]` front cover, `createVHSSpineTexture('ORSC · Home Video')`, and `createVHSBackCoverTexture(config)` with teal status sticker. Citations: `src/components/ProfileView.tsx:125-156`
- Desktop (`>= 768px`): VHS glides from centered top thumbnail (`startY = visHalfH * 0.76`, `scale = 0.23`) to left lane (`posX = -visHalfW * 0.62`, `scale = 0.68..0.88`, `rotY = 0.82π`), while text container shifts right via `paddingLeft: calc(3rem + 38% * activeFocus)` + staggered horizontal wave (`bioShiftX`, `row1ShiftX`, `row2ShiftX`). Citations: `src/components/ProfileView.tsx:207-230`, `src/components/ProfileView.tsx:266-286`
- Mobile (`< 768px`): VHS docks cleanly in upper-right corner (`scale = 0.21..0.34`, `posX = visHalfW * 0.56`) so full-width text stays unobstructed. Citations: `src/components/ProfileView.tsx:199-206`
- `Inspect 3D Tape ↻` / `Return Tape ↑` button toggles `tapePulled`, engaging both the 3D flip/cassette lift (`+0.38`) and the rightward text shift together. Citations: `src/components/ProfileView.tsx:231-233`, `src/components/ProfileView.tsx:417-425`

## Connected to

- **owns:** Profile scroll loop, `scrollDepth` / `tapePulled` state, Profile 3D VHS WebGL canvas
- **owned-by:** [app-stage-router](../shell/app-stage-router.md) (`src/App.tsx:160`)
- **joins:** [club-config](../shell/club-config.md), [webgl-factory](webgl-factory.md) (`createVHSBackCoverTexture`, `createCompositeVHSTapeMesh`)
- **looks-like-but-is-not:** `HomeCarousel` — Profile renders only 1 hero VHS with a bespoke back cover and never navigates to `/work/:slug`

## If you change this

- **Hits:** Desktop non-overlap margin between 3D VHS (`z-10`) and editorial typography (`z-20`), infinite scroll loop wrap point, and back-cover text drawn onto `backTex`
- **Does not hit:** `HomeCarousel` arc positions or `CaseStudyView`'s `[03 · DEPARTMENTS & BOARD]` panel

## Surfaces

| Surface | Role |
|---|---|
| Visitor on `/profile` | scrolls vertically or toggles `Inspect 3D Tape ↻` |
| `public/club-config.json` | supplies bio, stats, departments, achievements, history, socials, recruitment status sticker |

## See

- Source: [`src/components/ProfileView.tsx`](../../../src/components/ProfileView.tsx)
- Back cover generator: [`src/utils/webgl.ts`](../../../src/utils/webgl.ts)
