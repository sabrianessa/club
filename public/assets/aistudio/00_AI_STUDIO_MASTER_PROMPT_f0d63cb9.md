# Google AI Studio / Antigravity — Pixel-Perfect Build Prompt (ORSC USTHB × `arcmarumo.com`)

> **Live-Verified Package:** Built from direct live-browser inspection of `https://www.arcmarumo.com/` across `/`, `/profile`, `/news-watch`, `/work/refresh`, and `/work/depthfirst`. Upload this unzipped folder (`00`–`05` specs, `public/club-config.json`, `assets/`, and `assets/comps/`) into **Google AI Studio (Build Mode)** or **Antigravity**.

---

## Referenced Agent Skills
* **2.5D Scroll Parallax & RGBA Pipeline:** `https://github.com/google-gemini/demolab` (`nano-banana-parallax`)
* **Frontend Craft & Consistency QA:** `https://github.com/Leonxlnx/taste-skill` (`design-taste-frontend`)
* **Image-to-Code Visual Matching:** `https://github.com/Leonxlnx/imagegen-skills` (`image-to-code`)

---

## Copy-Paste Build Prompt

Build the official static web showcase for the **Operations Research Society Club (ORSC)** at the **Faculty of Mathematics, USTHB (Algiers)** using **Vite + React + TypeScript + Three.js (WebGL2) + GSAP (`ScrollTrigger`) + Lenis**. Match `assets/comps/` and the exact live-verified `arcmarumo.com` specifications below.

### 1. Cold Open (`assets/comps/beat0_faculty_crt.jpg`)
- Full-bleed `100vw × 100svh` of `assets/faculty-courtyard-sunset.jpg` (people-free USTHB Math Faculty courtyard in sunset-twilight).
- Centered standalone CRT displaying the **crisp white/teal-blue Brain-Tree** (NEVER red).
- On scroll, click, or `Enter`, the courtyard stays grounded while the camera smoothly zooms `scale(1) → scale(4.5)` over `1100ms cubic-bezier(0.76, 0, 0.24, 1)` straight into the CRT glass, then mounts the Preloader.

### 2. CRT Shell, Preloader & Persistent `arcmarumo.com` HUD (NO Background Watermark)
- **CRT Bezel (`tv-glass`):** Full-viewport black outer border with rounded CRT screen (`border-radius: 28px` desktop / `16px` mobile), pure `#111111` background (**NO background logo watermark, NO grid lines**), subtle horizontal scanlines (`repeating-linear-gradient(to bottom, transparent 0px, transparent 2px, rgba(0,0,0,0.16) 3px)`), inner vignette (`inset 0 0 90px rgba(0,0,0,0.78)`), and a faint diagonal window-light glare at upper right.
- **Preloader:** `LOADING` bottom-left, `0 → 100` (`tabular-nums`) bottom-right over `1400ms` ease-out, above a full-width `- - -` dashed line filling left-to-right into `||||||||` vertical tick bars.
- **Top HUD (Inline on Desktop — NO `[menu]` button):**
  - **Top-Left:** Active route with `≡` prefix (`≡ HOME`, `≡ PROFILE`, `≡ NEWS WATCH`) + live ticking `00:00:00` session timer.
  - **Top-Center:** Small crisp white Brain-Tree icon + `ORSC` with thin white underline, and `YEAR 2026` in gray monospace directly underneath.
  - **Top-Right:** Inline uppercase monospace links: `PROFILE`, `NEWS WATCH`, `CONTACT` (active route gets `≡` + underline; `< 768px` collapses cleanly to mobile nav).
- **Bottom HUD:**
  - **Bottom-Left:** Live `HH:MM CET` (`Africa/Algiers`, `hour12: false`) + `B&W [OFF]` toggle (`250ms` character-scramble to `B&W [ON]` applying `grayscale(100%)` across the CRT; **NO `SOUND [OFF]`**).
  - **Bottom-Center (on Home):** Active tape title in gray monospace, short white uppercase summary, and service tags (`ROUTING • SIMULATION`).
  - **Bottom-Right:** Dynamic `SOURCE: <OS>` (`MAC`, `WINDOWS`, `LINUX`, `ANDROID`, `IOS`) + `EMAIL` (`mailto:` from `club-config.json`).

### 3. The 4 Exact `arcmarumo.com` Routes (`assets/comps/`)
1. **Home (`/`, `assets/comps/beat1_arcmarumo_carousel.jpg`):**
   - Curved 3D arc of **retro VHS tape sleeves** (`ORSC Home Video` header between horizontal rules, `VHS` badge bottom-left, year, and globe/node icon) in Three.js (`requestAnimationFrame` 60–120Hz, damping `1 - Math.exp(-8 * dt)`).
   - `[SCROLL/DRAG]` cursor rotates the arc (`power3.out`, `650ms` snap), alongside `ArrowLeft`/`ArrowRight` + `Enter` or click on centered tape to open. Side tapes tilt and dim.
2. **Profile (`/profile`, `assets/comps/beat7_profile_scroll_motion.jpg`):**
   - Top-center small VHS sleeve thumbnail + centered off-white serif bio + two-column bracketed monospace lists (`[DEPARTMENTS]` `HR`, `DCM`, `ER`, `DPA` with `([Members])` & `[ACHIEVEMENTS]` / `[HISTORY]` & `[SOCIALS]`).
   - **Infinite Vertical Scroll Loop:** As you scroll down, the small VHS thumbnail **zooms and rotates into a large 3D VHS box** (`ORSC · Home Video` spine + `Now Playing` back cover with teal-blue status sticker) centered on screen while the surrounding typography cylindrically warps around it.
3. **News Watch (`/news-watch`, `assets/comps/beat8_news_watch.jpg`):**
   - Full-viewport **3D wireframe globe** in the center with giant serif `NEWS WATCH` typography wrapping around its equator.
   - 8–12 rectangular event/project preview cards (`ORS IceBreaker`, `IntelliRoute`, `Huawei ICT Fair`, `Python Workshops`, etc.) orbiting the globe continuously in 3D space.
   - Continuous horizontal marquee ticker between two thin gray rules just above the bottom HUD.
4. **Case Studies (`/work/:slug`, `assets/comps/beat5_horizontal_case.jpg` & `beat3_join_splitcard.jpg`):**
   - **LTR Horizontal Track:** Vertical scroll (`GSAP ScrollTrigger`, `scrub: 1`, `ease: "none"`) translates horizontally (`translateX(-Xpx)`) across the curved CRT glass (`< 768px` falls back to vertical scroll).
   - Bracketed sections: `[THE BRIEF]`, `[01 · THE COMMUNITY]` (club photo placeholder with dark pill Figma collaborator cursors), `[02 · WHAT WE DO]` (`40% / 30% / 30%`), `[03 · DEPARTMENTS & BOARD]`, `[FOCUS]` mockup frames, `[NEXT TAPE]` footer, and full-width `- - -` → `|||||||||||||` dashed tick progress bar above the bottom HUD.
   - **Contact / Join ORSC (`assets/comps/beat3_join_splitcard.jpg`):** Split-card over `assets/usthb-auditorium-sunset.jpg` (people-free USTHB Auditorium far behind, small CRT on right lawn with white/teal-blue Brain-Tree, matte `#111214` left card toggled by `recruitment.isOpen` in `public/club-config.json`).

### 4. Runtime Config & Guardrails
- Fetch `/public/club-config.json` at runtime so officers can edit names, counts (`[Member Count]`), `recruitment.isOpen`, or `Email` without rebuilding.
- Honor `@media (prefers-reduced-motion: reduce)` and verify `1440×960` + `390×844` with zero horizontal overflow.
