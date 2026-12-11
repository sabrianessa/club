# Director's Visual Storyboard — ORSC USTHB (7-Beat Z-Axis Film)

**Format:** 16:9 Desktop Stage (`900vh` virtual scroll) · **Camera:** Physical Dolly Push-In (`translate3d` + multi-plane `scale`) · **Pacing:** `cubic-bezier(0.22, 1, 0.36, 1)` with 25% dwell plateaus at each revelation.

## Beat 0: Cold Open — The Courtyard Establishing Shot

**Scroll Window:** `0.00 → 0.14` | **Shot Type:** Wide Architectural One-Point Symmetry | **Mode:** Daylight (`#F6F4EF`)

* **Frame Composition:**

  * **Background & Midground:** `faculty-math-courtyard.jpg` locked to the `50%` central vanishing point (fountain + 5 white-trimmed arches). Top overcast sky feathered cleanly into `--bg-paper` (`#F6F4EF`).

  * **Focal Subject (Lower-Center Axis, `bottom: 11vh; left: 50%`):** Retro-industrial CRT workstation (`26vw`) sitting on the courtyard axis, terminal cursor blinking: `> ORSC_USTHB.init()`.

  * **Rule of Thirds HUD:** Top-Left (`5.5vh / 5.5vw`): Living Brain-Tree SVG + `ORSC`; Top-Right (`5.5vh / 5.5vw`): Nav + `Join ORSC` pill; Bottom-Right (`4vh / 5.5vw`): `Scroll to enter ↓`.

* **Camera Motion (`0.02 → 0.14`):** Physical Dolly Push-In. Foreground palms & planters scale `1.00 → 1.85` and part laterally (`±14vw`); midground arches scale `1.00 → 1.32`; far sky scales `1.00 → 1.08`; CRT workstation scales `1.00 → 3.80` until its glass fills `100vw × 100svh`.

* **Cut to Beat 1:** Frame-Within-a-Frame **Match Cut**—at `0.14`, the CRT bezel exits the viewport and a `1px` horizontal phosphor line (`--phosphor-mint` `#2DD4BF`) expands vertically (`scaleY: 0.01 → 1`), dissolving into `#0B0D11`.

## Beat 1: Crossing the Glass — "What Is ORSC?"

**Scroll Window:** `0.14 → 0.28` | **Shot Type:** Medium Two-Shot (Asymmetric Left Third) | **Mode:** Obsidian (`#0B0D11`)

* **Frame Composition:**

  * **Left Third (`left: 8vw; width: 34vw`):** Headline in `Instrument Serif`: *"Believe in yourself first. The power of math second."* Below it, concise 2-line intro + dynamic `metrics[]` strip (`[Member Count]`, `[Workshop Count]`, `5+ Projects`) from `04_club-config.json`.

  * **Right Two-Thirds (Lead Room):** Floating **Living Brain-Tree SVG** (20 nodes) whose Bezier edges draw in and pulse `--phosphor-mint` (`#2DD4BF`), layered behind a masked, parallax-drifting cutout of the ORSC team photo.

* **Camera Motion:** Subtle Z-drift (`scale: 0.72 → 1.00` during entry, `25%` dwell plateau for reading, then `1.00 → 1.35` past camera as Beat 2 rises from behind).

* **Cut to Beat 2:** Rack Focus—Beat 1 elements soften (`opacity: 1 → 0`, `scale → 1.35`) as Beat 2's 3-ring SVG sharpens into the focal plane from `scale: 0.68`.

## Beat 2: The Engine — Mission & 40 / 30 / 30 Split

**Scroll Window:** `0.28 → 0.44` | **Shot Type:** Reverse Asymmetric (Right Third Focus) | **Mode:** Obsidian (`#0B0D11`)

* **Frame Composition (Flips Beat 1 Symmetry to Keep Eye Moving):**

  * **Left Two-Thirds (Lead Room):** Animated 3-ring SVG breakdown rotating smoothly with scroll:

    * `40%` Training Sessions (`--signal-amber` `#F59E0B`)

    * `30%` Applied Projects (`--phosphor-mint` `#2DD4BF`)

    * `30%` Hackathons & Stands (`--accent-cobalt` `#1D4ED8`)

  * **Right Third (`right: 8vw; width: 34vw`):** Staggered Z-arrival of the **4 Mission Pillars (`01`–`04`)** in `JetBrains Mono` indices + `Inter` titles: Advance OR, Bridge to Careers, Translate Theory into Practice, Academic & Peer Support.

* **Camera Motion:** Scrubbed ring arc-draw (`stroke-dashoffset`) synced to scroll; pillars stagger in at `80ms` Z-offsets and lock crisp during the dwell plateau.

* **Cut to Beat 3:** Diagonal Z-corridor opens down the center axis.

## Beat 3: Hall of Algorithms & Projects

**Scroll Window:** `0.44 → 0.64` | **Shot Type:** Tracking Dolly Through Z-Corridor | **Mode:** Obsidian (`#0B0D11`)

* **Frame Composition:**

  * Five smoked-glass project cards (`#141821`) alternate along the Left Third and Right Third (`IntelliRoute EMS`, `ORSC Knapsack Solver`, `Monte Carlo Pi Estimation`, `Whale Optimization Algorithm`, `ORSC Workshops`)—each paired on the opposite side with a lightweight animated mathematical motif (shortest-path grid, knapsack tree, Monte Carlo circle, Ackley contour).

* **Camera Motion:** Each card enters at `scale(0.75) opacity(0)`, reaches `scale(1.00) opacity(1)` in the focal zone, and glides past at `scale(1.32) opacity(0)`.

* **Interactive Pause:** Clicking any card opens a clean slide-over drawer with the project summary and GitHub link (`04_club-config.json`) without resetting scroll position.

* **Cut to Beat 4:** Last project card exits past the lens, revealing warm editorial photography in mid-depth.

## Beat 4: Proof in the Field — Club Vibes

**Scroll Window:** `0.64 → 0.78` | **Shot Type:** Multi-Plane Parallax Montage | **Mode:** Obsidian (`#0B0D11`)

* **Frame Composition:**

  * **3-Plane Photo Stream:** Verified club photos (Huawei ICT Job Fair 2024 stand, Tower of Hanoi puzzle challenge, coding/laptop sessions) pass at staggered Z-speeds (`0.8x`, `1.0x`, `1.2x`) so depth feels tangible.

  * **Anchored Strip:** 4 concise *"Why Join ORSC"* cards (`Learn by Doing`, `Teamwork & Leadership`, `Industry & Researcher Network`, `Motivated Community`).

* **Camera Motion:** Smooth horizontal/depth drift (`translate3d`) with subtle parallax separation between photo frames and caption tags.

* **Cut to Beat 5:** Photos clear outward, snapping cleanly into an architectural 2×2 grid.

## Beat 5: The 4 Departments & Rotating Board

**Scroll Window:** `0.78 → 0.90` | **Shot Type:** Balanced Architectural Grid | **Mode:** Obsidian (`#0B0D11`)

* **Frame Composition:**

  * **Top Band:** 2×2 smoked-glass grid (`HR`, `DCM`, `ER`, `DPA`) with `JetBrains Mono` department codes and crisp `Inter` summaries.

  * **Bottom Band:** Dynamic `officers[]` strip rendered strictly from `04_club-config.json` (`[President Name]`, `[Vice President Name]`, `[Secretary Name]`). When `photo: null`, renders clean geometric initial badges—zero fake AI portraits.

* **Camera Motion:** Gentle Z-settle (`scale: 0.92 → 1.00`), giving the viewer a steady, readable organizational overview before the finale.

* **Cut to Beat 6:** Screen dims slightly as the camera pulls back to reveal the full-bleed closing horizon.

## Beat 6: Act III Finale — The "Log Off" Cinematic Footer

**Scroll Window:** `0.90 → 1.00` | **Shot Type:** Full-Bleed `100svh` Locked-Off Finale | **Mode:** Dusk-to-Night CRT

* **Frame Composition (`105u / 78u` Desktop Grid, `1u = 1/1902 vw`):**

  * **Top-Left:** `ORSC` wordmark in `Instrument Serif` where the `"O"` is an interactive `<button>` power symbol, plus tagline & copyright.

  * **3 Link Columns:** `Explore` (About, Mission, Projects, Departments), `Community` (Join ORSC modal reading `recruitment.isOpen`, Workshops, GitHub), `Connect` (Instagram, YouTube, LinkedIn).

  * **Center-Bottom Horizon:** Grounded CRT silhouette under twinkling 4-point star glints.

  * **Footer Affiliation Bar:** `assets/ORSC.png` at `40px` beside `© 2026 Operations Research Society Club — USTHB`.

* **Interactive Climax:** Clicking the power-`"o"` dims the scene to night, collapses the CRT screen to a single point of light, and arcs that glowing dot along a quadratic Bezier path (`0.78s` cubic in-out) into the power-`"o"` halo. Clicking again brings the scene back online.