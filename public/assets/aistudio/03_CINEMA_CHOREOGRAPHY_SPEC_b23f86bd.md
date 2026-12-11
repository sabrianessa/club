# Cinema Choreography & Camera Bible — ORSC USTHB

**Authored from:** 20-Year Cinematographer + 20-Year Senior Design Engineer Perspective

**Core Law:** *"A camera move earns its keep only when the last frame reveals a truth the first frame could not."* Every scroll pixel acts as a physical dolly track (`0.00` → `1.00`), never a cheap optical zoom.

## 1. Cinematographic Principles Translated to Web Engineering

| Cinema Law | Film Meaning | Exact Web / CSS / GSAP Implementation | 
| ----- | ----- | ----- | 
| **1. One-Point Symmetry (Cold Open)** | Establishing grandeur and institutional weight (e.g., Kubrick / Anderson). | `faculty-math-courtyard.jpg` centers the 5 pointed arches and fountain at `X = 50%`. The CRT workstation locks onto this exact vanishing-point axis. | 
| **2. Rule of Thirds (`33.3%` / `66.7%`)** | Never center every shot. Place subjects on power intersections and leave **Lead Room** (usable air) in the direction of motion/visuals. | Inside the CRT (Scenes 1–5), copy blocks alternate between Left Third (`left: 8vw; width: 34vw`) and Right Third (`right: 8vw; width: 34vw`), leaving the opposite 60% open for live mathematical graphs. | 
| **3. Physical Dolly vs. Optical Zoom** | Optical zoom flattens space; a physical dolly moves the lens through air, making foreground objects part faster than the background. | Multi-plane `scale` + `translate3d` divergence: Far Sky `1.00→1.08`, Mid Arches `1.00→1.32`, Foreground Palms/Pavers `1.00→1.85` + `translateX(±14vw)`. | 
| **4. Frame-Within-a-Frame & Match Cut** | Using a doorway, window, or monitor to bridge two worlds seamlessly. | As the CRT glass fills `100%` of the viewport (`scroll = 0.14`), a `1px` white horizontal CRT beam expands (`scaleY: 0.01 → 1`) and cross-dissolves into `--bg-obsidian` (`#0B0D11`). | 
| **5. Rack Focus (Depth of Field)** | Shifting sharpness from background to foreground to direct attention. | Incoming Z-elements start at `scale(0.68)`, `opacity: 0`; lock crisp at `scale(1.00)`, `opacity: 1` during their dwell beat; and exit past the camera at `scale(1.38)`, `opacity: 0`. | 
| **6. The Spielberg Ease-Out** | Camera decelerates into a beat so the audience absorbs the revelation ("a period at the end of a sentence"). | Use `power3.inOut` / `cubic-bezier(0.22, 1, 0.36, 1)` with a `25%` dwell plateau inside each scene's scroll range. | 

## 2. Master Timeline & Scroll-Progress Map (`0.00` → `1.00`)

Total virtual scroll height: **`900vh`** (desktop) / **`650vh`** (mobile, reduced Z-amplitude).

### Beat 0: Cold Open — The Courtyard Establishing Shot (`0.00 – 0.14`)

* **Framing:** Full-bleed `100vw × 100svh`. Top sky feathered into `--bg-paper` (`#F6F4EF`).

* **Rule of Thirds HUD:**

  * Top-Left Third (`top: 5.5vh; left: 5.5vw`): Living Brain-Tree SVG + `ORSC` (`Instrument Serif`).

  * Top-Right Third (`top: 5.5vh; right: 5.5vw`): Minimal nav + `Join ORSC` pill.

  * Lower-Center Axis (`bottom: 11vh; left: 50%`): Vintage CRT workstation (`width: clamp(260px, 26vw, 420px)`), terminal idle `> ORSC_USTHB.init()`.

  * Bottom-Right Third (`bottom: 4vh; right: 5.5vw`): `Scroll to enter ↓` (`JetBrains Mono`, `12px`).

* **Dolly Motion (`0.02 → 0.14`):** Foreground palms/planters scale `1.0 → 1.85` and drift outward (`±14vw`); CRT scales `1.0 → 3.8` until its inner screen fills `100vw × 100svh`.

### Beat 1: Match Cut & Identity — "What Is ORSC?" (`0.14 – 0.28`)

* **Transition (`0.14 – 0.16`):** Horizontal phosphor beam flash (`--phosphor-mint` `#2DD4BF` at 15% opacity) clears into `--bg-obsidian` (`#0B0D11`).

* **Composition:**

  * **Left Third:** Headline (*"Believe in yourself first. The power of math second."*) + concise club intro + dynamic `metrics[]` strip from `club-config.json`.

  * **Right Two-Thirds (Lead Room):** Interactive/scroll-reactive **Brain-Tree SVG** with 20 glowing nodes lighting up sequentially, layered behind a masked floating cutout of the ORSC team photo.

### Beat 2: The Engine — Mission & 40 / 30 / 30 Split (`0.28 – 0.44`)

* **Composition (Flip Symmetry):**

  * **Left Two-Thirds:** Animated 3-ring SVG breakdown (`40%` Training `#F59E0B`, `30%` Projects `#2DD4BF`, `30%` Hackathons `#1D4ED8`) rotating smoothly with scroll.

  * **Right Third:** Staggered Z-arrival of the **4 Mission Pillars (`01`–`04`)**.

### Beat 3: Hall of Algorithms & Projects (`0.44 – 0.64`)

* **Composition:** Cards travel along a diagonal Z-corridor (alternating Left Third / Right Third) so each project (`IntelliRoute`, `ORSC Knapsack`, `Monte Carlo Pi`, `Whale Optimization`, `ORSC Workshops`) enters at `scale(0.75)` and locks at `scale(1.0)` before passing the viewer.

* **Interactive Pause:** Clicking any card opens a clean slide-over drawer with algorithm details and GitHub link without resetting scroll position.

### Beat 4: Proof in the Field — Club Vibes (`0.64 – 0.78`)

* **Composition:** 3-plane photo gallery (Huawei ICT Job Fair 2024, Tower of Hanoi challenge, coding sessions) drifting past at staggered Z-depths (`0.8x`, `1.0x`, `1.2x`), paired with the 4 concise *"Why Join ORSC"* pillars.

### Beat 5: The 4 Departments & Rotating Board (`0.78 – 0.90`)

* **Composition:** Clean 2×2 architectural grid (`HR`, `DCM`, `ER`, `DPA`) in smoked-glass cards (`#141821`), followed by the dynamic `officers[]` strip rendered strictly from `club-config.json`.

### Beat 6: Act III Finale — The "Log Off" Cinematic Footer (`0.90 – 1.00`)

* **Composition:** Full-bleed `100svh` closing frame (`overflow: hidden`) modeled directly on the `"offline"` spec:

  * Grid anchored at `105u / 78u` (`1u = 1/1902 vw`) with `Instrument Serif` wordmark + 3 link columns (`Explore`, `Community`, `Connect`).

  * **Interactive Power-O:** Clicking the `"o"` triggers the dusk-to-night transition, collapses the CRT screen to a single point of light, and arcs that glowing dot along a quadratic Bezier path (`0.78s` cubic in-out) into the power-`"o"` halo.

  * **Affiliation Seal:** `assets/ORSC.png` at `40px` beside `© 2026 Operations Research Society Club — USTHB`.

## 3. Mobile Adaptation (`<= 760px`) & Reduced Motion

* **Mobile (`<= 760px`):** Replace aggressive horizontal lateral parting with clean vertical Z-scale (`0.88 → 1.04`) and stack Rule-of-Thirds blocks vertically (`100%` width, `20px` side gutters) so typography never clips or crowds visuals.

* **`prefers-reduced-motion: reduce`:** Disable all GSAP `ScrollTrigger` pinning/Z-scaling and render all 7 scenes as a crisp, static, high-contrast vertical editorial page.