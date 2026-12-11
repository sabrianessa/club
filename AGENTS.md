# ORSC ©'26 — USTHB Operations Research Society Club

Static Vite + React 19 + TypeScript + Three.js (WebGL2) showcase for the Operations Research Society Club at USTHB (Algiers), styled after `arcmarumo.com` with a text-free 4K CRT intro, 3D VHS archive, reactive Profile VHS stage, 3D News Watch globe, horizontal case studies, and runtime-editable club config.

## Where things live

| Path | Role | What it holds |
|---|---|---|
| [`map/AGENTS.md`](map/AGENTS.md) | Catalog (L0) | Full ICM System Map: nouns, verbs, universes (`live` / `leftover` / `ghost`), name collisions, and edit impact |
| [`public/club-config.json`](public/club-config.json) | Live Data | Runtime-editable club copy, 5 core VHS pillars, departments, officers, recruitment toggle, and 10 News Watch items |
| [`src/`](src/App.tsx) | Live Code | React SPA, 4 WebGL2/Three.js scenes, pure math/routing utilities (`src/utils/orscLogic.ts`), and `node:test` suite |
| [`public/assets/aistudio/`](public/assets/aistudio/00_AI_STUDIO_MASTER_PROMPT_f0d63cb9.md) | Mixed | Live images (`beat0`, `beat2`, `ORSC.png`) alongside leftover initial specs and mockups |

## Route by task

| If you are... | Open first | Then stop at |
|---|---|---|
| Orienting cold on this repo | [`map/AGENTS.md`](map/AGENTS.md) | The relevant cluster `_index.md` + 1 object card |
| Checking what a code or config edit will break | [`map/effects/CONTEXT.md`](map/effects/CONTEXT.md) | The linked object/process cards |
| Updating club text, officers, or recruitment status | [`map/processes/update-club-content.md`](map/processes/update-club-content.md) | `public/club-config.json` + unit test check |
| Editing a WebGL scene or route view | [`map/objects/CONTEXT.md`](map/objects/CONTEXT.md) | The owning card's `See` source link |

## Verification commands

Run from the workspace root:

- Unit tests: `npx --yes tsx --test src/utils/orscLogic.test.ts`
- Type check: `npm run lint`
- Production build: `npm run build`
- Map link integrity: `python3 -I map/_tools/links.py . --skip public`

## The one rule

`src/` and `public/club-config.json` are the source of truth; [`map/`](map/AGENTS.md) cites them and never becomes a second spec. After any structural edit, update the touched card and rerun `python3 -I map/_tools/index.py` and `python3 -I map/_tools/links.py`.
