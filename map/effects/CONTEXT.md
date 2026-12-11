# Change-Impact Index (`effects/`)

Open the listed cards **before** making a change. This index points to cards; first-order `Hits` / `Does not hit` waterfalls live on the cards themselves.

## If you are changing...

| Target area | Open these cards first | Primary verification check |
|---|---|---|
| Opening USTHB vista, tree motion, CRT flicker, or scroll glide | [intro-photo-scene](../objects/scenes/intro-photo-scene.md), [cold-open-to-crt](../processes/cold-open-to-crt.md), [live-media-plates](../objects/assets/live-media-plates.md) | Visual check on `/` at rest + mid-scroll; `innerText.length === 0` |
| Club text, departments, officers, news items, or `recruitment.isOpen` | [club-config](../objects/shell/club-config.md), [update-club-content](../processes/update-club-content.md), [contact-split-card](../objects/views/contact-split-card.md) | `npx --yes tsx --test src/utils/orscLogic.test.ts` + verify all `slug` refs |
| VHS slipcase cardboard texture, cassette height, or 3D mesh dimensions | [webgl-factory](../objects/scenes/webgl-factory.md), [home-vhs-carousel](../objects/scenes/home-vhs-carousel.md), [profile-vhs-stage](../objects/scenes/profile-vhs-stage.md) | Sync `REST_CASSETTE_Y` across `webgl.ts`, `HomeCarousel.tsx`, and `ProfileView.tsx` |
| Home core pillars, `[PLAY TAPE]` pop-up, or magnetic ribbon transition | [home-vhs-carousel](../objects/scenes/home-vhs-carousel.md), [play-vhs-tape](../processes/play-vhs-tape.md) | Click `[PLAY TAPE]` on `/?autostart=1` → lands on `/work/orsc-overview` |
| Profile 3D VHS stage or reactive non-blocking typography | [profile-vhs-stage](../objects/scenes/profile-vhs-stage.md), [webgl-factory](../objects/scenes/webgl-factory.md) | Check `/profile?autostart=1` scrolled (`scrollTop = 440`) for zero text/VHS overlap |
| News Watch globe, equatorial ribbon, or orbiting 3D cards | [news-watch-globe](../objects/scenes/news-watch-globe.md), [webgl-factory](../objects/scenes/webgl-factory.md) | Check `/news-watch?autostart=1` for clean front/back ribbon separation |
| Horizontal case study panels or interactive OR labs | [case-study-track](../objects/views/case-study-track.md), [club-config](../objects/shell/club-config.md) | Check `/work/orsc-projects` (A* lab) and `/work/orsc-hackathons` (Monte Carlo lab) |
| URL routes, `?autostart=1`, CRT HUD, or `B&W` toggle | [app-stage-router](../objects/shell/app-stage-router.md), [crt-shell-hud](../objects/shell/crt-shell-hud.md) | `npx --yes tsx --test src/utils/orscLogic.test.ts` + `npm run lint` |
| Cleaning up unused images, specs, or `package.json` deps | [leftover-and-ghosts](../objects/assets/leftover-and-ghosts.md), [live-media-plates](../objects/assets/live-media-plates.md), [build-toolchain](../objects/shell/build-toolchain.md) | Confirm zero hits in `src/` and `public/club-config.json` before deleting; preserve `beat0`, `beat2`, `ORSC_d2d78d2c.png` |

## Outside consumers (pointing INTO this tree)

| External consumer | Path / contract it depends on | Owning card |
|---|---|---|
| AI Studio preview host & Cloud Run container | Port `3000`, `DISABLE_HMR=true` in `vite.config.ts`, `metadata.json` app name & capabilities | [build-toolchain](../objects/shell/build-toolchain.md) |
| Browser & automated test harnesses | `/?autostart=1`, `/profile?autostart=1`, `/news-watch?autostart=1`, `/work/:slug`, `/contact`, `/join` | [app-stage-router](../objects/shell/app-stage-router.md) |
| External Google Fonts CDN | `Playfair Display`, `DM Sans`, `JetBrains Mono` loaded by `index.html` | [build-toolchain](../objects/shell/build-toolchain.md) |
| Static-host ORSC officers | Runtime `/club-config.json` served from `public/club-config.json` with `no-cache` | [club-config](../objects/shell/club-config.md) |
| External social/repo outbound links | `instagram.com/orsocietyclub`, `github.com/ORSClub`, `youtube.com`, `linkedin.com` in `public/club-config.json` | [club-config](../objects/shell/club-config.md) |
