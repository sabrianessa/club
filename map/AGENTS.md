# ORSC System Map

Walkable edit graph of the ORSC ©'26 web application: what the nouns are, how runtime flows move, which files are live vs leftover vs ghost, and what else moves when you change one.

## Name collisions (product language vs code)

| Product term | Code / file name | Owning card |
|---|---|---|
| Opening Intro / Title Vista | `ColdOpen` + `IntroPhotoScene` | [intro-photo-scene](objects/scenes/intro-photo-scene.md) |
| CRT Bezel / Persistent HUD | `CrtShell` + `.tv-glass` / `.crt-*` | [crt-shell-hud](objects/shell/crt-shell-hud.md) |
| Home Core Pillars / VHS Archive | `HomeCarousel` + `TapeProject[]` | [home-vhs-carousel](objects/scenes/home-vhs-carousel.md) |
| Archive Tape / Case Study (`/work/:slug`) | `CaseStudyView` (HUD label: `ARCHIVE`) | [case-study-track](objects/views/case-study-track.md) |
| Join ORSC / Contact (`/contact` or `/join`) | `ContactSplitCard` | [contact-split-card](objects/views/contact-split-card.md) |
| Live Club Data | `public/club-config.json` (NOT `public/assets/aistudio/club-config_cd28f127.json`) | [club-config](objects/shell/club-config.md) |

## Where things live

| Folder | What it holds |
|---|---|
| [`CONTEXT.md`](CONTEXT.md) | How to walk the map, universe definitions, and whole-repo classification |
| [`_meta/schema.md`](_meta/schema.md) | Closed node types (`object`, `process`), frontmatter contract, and naming rules |
| [`objects/CONTEXT.md`](objects/CONTEXT.md) | 4 noun clusters (`shell/`, `scenes/`, `views/`, `assets/`) with generated `_index.md` per cluster |
| [`processes/CONTEXT.md`](processes/CONTEXT.md) | 4 runtime and content-edit verb cards with generated `_index.md` |
| [`effects/CONTEXT.md`](effects/CONTEXT.md) | Change-impact index: which cards to open before editing X, plus outside consumers |
| `_templates/` | Blank `object.md` and `process.md` starters |
| `_tools/` | `index.py` (regenerates `_index.md`) and `links.py` (checks every relative link and input path) |

## Route by question

| Question | Go to |
|---|---|
| What breaks if I edit X? | [`effects/CONTEXT.md`](effects/CONTEXT.md) |
| Where does routing, config, or CRT HUD live? | [`objects/shell/_index.md`](objects/shell/_index.md) |
| How do the Three.js / WebGL2 scenes work? | [`objects/scenes/_index.md`](objects/scenes/_index.md) |
| How do Case Studies or Contact/Join work? | [`objects/views/_index.md`](objects/views/_index.md) |
| Which images, scripts, or npm packages are live vs unused? | [`objects/assets/_index.md`](objects/assets/_index.md) |
| How does a user flow or officer edit run end-to-end? | [`processes/_index.md`](processes/_index.md) |
