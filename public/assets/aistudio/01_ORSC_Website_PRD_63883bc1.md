# Product Requirements Document (PRD): ORSC USTHB — Z-Axis Interactive Showcase

**Project:** Operations Research Society Club (ORSC) Official Web Experience  
**Institution:** Faculty of Mathematics, USTHB (Bab Ezzouar, Algiers)  
**Target Stack:** Static Web App (Vite + React or Vanilla HTML/CSS/JS + GSAP ScrollTrigger + Canvas/WebGL), Zero Backend / Zero SQL, Free Static Hosting (GitHub Pages / Vercel / Cloudflare Pages)  
**Build Target:** Google AI Studio (Build Mode) / Antigravity  
**Reference Benchmarks:** `google-gemini/demolab` (`nano-banana-parallax`), `"offline"` CRT Power-Button Footer, `microclub.info` (USTHB Club Structure)

---

## 1. Product Vision & Core Experience

Most university club websites are flat vertical brochures: navbar, hero banner, 3-column cards, footer. ORSC is a **Mathematics and Operations Research** club—its medium should feel like stepping inside a living optimization problem.

### The Core Metaphor: "Portal Into the Machine" (Z-Axis Story)
Instead of scrolling *down* a flat page, scrolling drives the user **forward along the Z-axis** (`scale`, `translate3d`, depth-of-field, and multi-plane parallax):
1. **The Physical Anchor (Math Faculty Courtyard):** The user opens on the real **USTHB Faculty of Mathematics** courtyard (`FACULTE DE MATHEMATIQUES / كلية الرياضيات`), framed by its symmetrical flanking wings, palm trees, central fountain, and 5 pointed arches. Centered on the courtyard axis sits a retro-industrial **all-in-one CRT workstation** (inspired by the `"offline"` reference).
2. **Entering the Screen:** As the user scrolls, the left/right palms and building wings part outward while the camera pushes *into* the CRT glass. Scanlines, a thin horizontal beam, and a phosphor flash transition the viewport from physical campus reality into the **ORSC Mathematical Universe**.
3. **Flying Past Living Artifacts:** Inside the screen, elements don't sit in static grids—layered 2.5D planes (using Nano Banana 3 native RGBA cutouts), directed graphs, Simplex polytopes, Knapsack trees, and club photos **scale up toward the viewer and glide past the camera** as the story progresses.
4. **The Power-Down Finale:** At the end of the journey, the scene settles into the **Cinematic Footer**, where clicking the power-symbol `"o"` dims the scene to night, collapses the CRT beam into a single point of light, and flies that light into the power button.

---

## 2. Configurability & Placeholder Architecture (`club-config.json`)

To ensure non-technical club members can update board rosters, member counts, recruitment status, or events in under two minutes without touching UI code, **all mutable club data must be decoupled into a single `club-config.json` file**.

- **No Hardcoded Board/Numbers in Components:** Every officer card, statistic counter, recruitment CTA, and event badge reads directly from `club-config.json`.
- **Safe Placeholders for Unverified / Rotating Data:** Items that change every academic year (President, Vice President, Secretary, active member count, event counts, recruitment dates) ship as clean bracketed placeholders (e.g. `[President Name]`, `[Member Count]`) until confirmed by the club.
- **Toggleable Recruitment State:** Setting `recruitment.isOpen` to `false` automatically switches the *Join ORSC* button to open a clean **"Applications Closed — Next Cycle: [Next Recruitment Window]"** modal instead of a broken form.

---

## 3. Information Architecture & Z-Axis Storyboard

Inspired by `microclub.info`'s clarity (About, Stats, Sections/Activities, Hall of Projects, Departments, Community, Contact) while avoiding clutter, the experience is structured into **7 Continuous Scroll Scenes**:

### Scene 0: The Math Faculty Courtyard & Workstation (0% – 14% Scroll)
- **Source Photo:** `faculty-math-courtyard.jpg` (`3264×2448`, 4:3 — USTHB Faculty of Mathematics).
- **3-Plane Z-Axis Decomposition:**
  - **Far Plane (`0.15x` speed):** Overcast sky + central `FACULTE DE MATHEMATIQUES` roofline (with a subtle top-edge sky-feather gradient into `--bg-paper` and optional cleanup of the thin overhead wire).
  - **Midground Plane (`0.45x` speed):** The 5 white-trimmed arches, central fountain, and left/right campus wings.
  - **Foreground Plane (`0.9x` speed):** Left & right palm trees, potted shrubs, and courtyard pavers—these scale and part outward toward the viewport edges as the user scrolls.
  - **Focal Subject (Centered at `50%` X-axis, aligned with the fountain/central arch):** A compact **beige/graphite all-in-one CRT workstation** (generated/isolated as a transparent RGBA PNG via Nano Banana 3) resting on a minimal pedestal in the courtyard.
- **Screen Idle:** Subtle scanline sweep + blinking terminal cursor inside the CRT glass: `> ORSC_USTHB.init() — Scroll to enter`.
- **Overlay Copy (Minimal):** Top-left Living Brain-Tree mark + `ORSC`; top-right `Scroll to enter ↓`.

### Scene 1: Crossing the Glass — "What Is ORSC?" (14% – 28% Scroll)
- **Transition:** Camera zooms into the CRT screen coordinates until the bezel exits the viewport edges, cross-dissolving into `--bg-obsidian` (`#0B0D11`).
- **Visual:** Deep obsidian canvas with subtle coordinate gridlines and floating **Brain-Tree neural nodes** (extracted from `ORSC.png`) connected by animated Bezier edges.
- **Content (Verified from IceBreaker Deck + Config Metrics):**
  - Headline: *"Believe in yourself first. The power of math second."*
  - Subcopy: The student community for Operations Research and Mathematics at USTHB, translating abstract theory into real-world decisions.
  - **Dynamic Stats Strip (from `club-config.json`):** `[Member Count]` Active Members · `[Workshop Count]` Workshops · `[Project Count]` Open Projects.
  - **Floating Cutouts:** Group photo of ORSC members (from IceBreaker Slide 2/8) masked cleanly with subtle depth parallax.

### Scene 2: Mission & The 40 / 30 / 30 Engine (28% – 44% Scroll)
- **Visual:** Four numbered mathematical pillars (`01` to `04`) fly forward in staggered Z-depth, paired with a clean **40 / 30 / 30 interactive radial/ring breakdown**:
  - **40% Training Sessions:** Workshops on optimization, data science, AI, and web dev.
  - **30% Applied Projects:** Real-world optimization, data analysis, and innovation challenges.
  - **30% Hackathons & Stands:** National/international competitions and inter-club collaborations.
- **Mission Pillars:**
  1. Advance and Elevate Operational Research
  2. Bridge the Gap to Professional Careers
  3. Translate Theory into Practice
  4. Provide Academic and Peer Support

### Scene 3: Hall of Algorithms & Projects (44% – 64% Scroll)
- **Visual:** A Z-axis gallery where each project card is accompanied by a live or stylized mathematical visual (graph, polytope, simulation grid) that reacts as it approaches the focal plane.
- **Verified Projects to Feature (stored in `club-config.json` for easy additions):**
  1. **IntelliRoute EMS** — Dynamic emergency routing & 2.5D/2D simulation engine (A* / shortest-path optimization).
  2. **ORSC Knapsack Solver** — Combinatorial optimization implementation (`github.com/ORSClub/ORSC-Knapsack`).
  3. **Monte Carlo $\pi$ Estimation** — Interactive stochastic simulation (`github.com/ORSClub/monte_carlo_pi_estimation_ORSC`).
  4. **Whale Optimization Algorithm** — Metaheuristic optimization on the Ackley function (`github.com/ORSClub/Whale-Optimization-Algorithm`).
  5. **ORSC Python & Web Workshops** — Open educational notebooks & web sessions (`github.com/ORSClub/ORSC-Workshops`, YouTube *"ORS Build your First Web Page"*).
- **Interaction:** Clicking any project opens a clean drawer/modal with its GitHub link and algorithm summary without breaking scroll position.

### Scene 4: Club Vibes & Proof in the Field (64% – 78% Scroll)
- **Visual:** Editorial photo stream moving past the camera in 2.5D planes (populated from `club-config.json` `events[]`, seeded with verified photos from IceBreaker Slide 9):
  - Huawei ICT Job Fair 2024 stand & team
  - Tower of Hanoi combinatorial puzzle challenge
  - Late-afternoon coding & problem-solving sessions
- **Why Join ORSC (4 Concise Cards):** Learn by Doing, Teamwork & Leadership, Industry & Researcher Network, Motivated Community.

### Scene 5: The 4 Departments & Leadership (78% – 90% Scroll)
- **Visual:** Clean 2×2 architectural grid + dynamically rendered officer strip.
- **Departments (Static Core Structure):**
  - **HR (Human Resources):** Recruitment, member growth, internal cohesion.
  - **DCM (Design & Creative Media / Comm & Management):** Visual identity, analytics, online presence.
  - **ER / RE (External Relations):** Sponsorships, partnerships, external events.
  - **DPA (Projects & Activities):** Workshops, competitions, technical execution.
- **Leadership (100% Driven by `club-config.json` `officers[]`):**
  - Renders placeholder cards (`[President Name]`, `[Vice President Name]`, `[General Secretary Name]`, etc.) with role, academic track (`[Specialty / Year]`), and optional portrait path (`null` falls back to a clean geometric avatar with role initials—no fake AI portraits).

### Scene 6: The "Log Off / Join ORSC" Cinematic Footer (90% – 100% Scroll)
- **Visual:** Full-bleed `100svh` closing scene inspired directly by the `"offline"` footer spec:
  - A grounded CRT/campus dusk-to-night transition with **4-point star glints** and drifting particles.
  - **Interactive Power-Button Wordmark:** Clicking the `"o"` in `ORSC` / `log off` triggers the CRT collapse sequence and toggles between *Online (Open Links / Join ORSC)* and *Offline (Night Sky / Minimal)*.
  - **3 Clean Columns:**
    - **Explore:** About, Mission, Projects, Departments
    - **Community:** Join ORSC (reads `recruitment.isOpen`), Workshops, GitHub
    - **Connect:** Instagram (`@orsocietyclub`), YouTube (`@OperationsResearchSocietyClub`), LinkedIn
  - **Footer Seal:** Small formal `ORSC.png` circular badge (`40px`) + `© 2026 Operations Research Society Club — USTHB`.

---

## 4. Technical Architecture & Google AI Studio Execution Plan

### 4.1 Asset & Image Pipeline
- **Hero Courtyard Photo:** Slice/mask `faculty-math-courtyard.jpg` into 3 depth layers (Sky/Roofline, Central Arches/Fountain, Foreground Palms/Shrubs) + composite the centered transparent CRT workstation PNG.
- **Optimization:** Serve tiered WebP (`2K` / `1K`) so mobile devices render smoothly without memory spikes.

### 4.2 Scroll & Performance Guardrails
- **Smooth Scroll:** Lenis + GSAP `ScrollTrigger` (scrubbed timelines) or native `requestAnimationFrame` scroll-progress interpolation (`0.0` → `1.0`).
- **GPU Compositing Only:** Animate only `transform` (`translate3d`, `scale`) and `opacity`—never `top`, `left`, `width`, or `filter: blur()` on large layers during scroll.
- **Accessibility (`prefers-reduced-motion`):** Automatically disable Z-axis zoom/parallax and present all 7 scenes as a clean, static, high-contrast vertical editorial page.
- **Google AI Studio Build Mode:** Feed `ORSC_Website_PRD.md`, `ORSC_Design_System_Colors_Logo.md`, and `club-config.json` together as context, instructing the builder to keep all mutable club data in `club-config.json` and preserve `prefers-reduced-motion` + WCAG AA contrast.

---

## 5. Content & Asset Readiness Checklist

| Asset / Data | Status | Source |
| :--- | :--- | :--- |
| **USTHB Math Faculty Courtyard Photo** | **Ready** | Uploaded (`3264×2448` 4:3 courtyard & arches) |
| Club Mission, 40/30/30 Split, 4 Departments | **Verified** | `ORS ice breaker.pptx` (Slides 2–7) |
| Club Logo (Brain-Tree + Seal) | **Verified** | `ORSC.png` |
| Member Group & Activity Photos | **Verified** | `ORS ice breaker.pptx` (Slides 2, 8, 9) |
| Open-Source Projects & YouTube Links | **Verified** | `github.com/ORSClub`, `youtube.com/c/operationsresearchsocietyclub` |
| Officer Roster, Stats & Recruitment Dates | **Placeholderized** | Controlled via `club-config.json` for instant updates |
