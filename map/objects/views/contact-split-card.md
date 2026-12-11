---
type: object
cluster: views
universe: live
status: verified
verified_at: 2026-12-11
revision: working-tree
entity: src/components/ContactSplitCard.tsx
description: Contact & Join ORSC split-card (/contact, /join) toggled by recruitment.isOpen with client-side validation and CRT Power-Off mode
---

# Contact Split Card (`ContactSplitCard`)

The `/contact` (and `/join`) split-card view set over the USTHB Faculty of Mathematics sunset courtyard photograph (`beat0_faculty_crt_0eb5c24b.jpg`), switching between Recruitment Open and Recruitment Closed forms strictly via `config.recruitment.isOpen`, plus the official `ORSC_d2d78d2c.png` affiliation seal and `LOG OFF` / `LOG ON` CRT standby toggle.

## Why this shape

Separates club recruitment cycles (controlled by one boolean in `public/club-config.json`) from code deploys while enforcing strict client-side email/name/major/terms validation with accessible `role="alert"` feedback and zero backend secrets.

## Shape

- Backdrop image uses `/assets/aistudio/beat0_faculty_crt_0eb5c24b.jpg`; bottom bar embeds `/assets/aistudio/ORSC_d2d78d2c.png` (36×36 seal) and `LOG OFF` / `LOG ON` CRT standby toggle (`poweredOff`). Citations: `src/components/ContactSplitCard.tsx:68-102`, `src/components/ContactSplitCard.tsx:314-337`
- `isRecruitmentOpen = config.recruitment.isOpen`: when `true`, validates `fullName`, email regex, `major`, and `acceptedTerms`; when `false` (default), validates email regex for IceBreaker notification alerts. Citations: `src/components/ContactSplitCard.tsx:26-58`, `src/components/ContactSplitCard.tsx:151-282`
- Submission state (`submitted`) is session-local React state (no backend/database write). Citations: `src/components/ContactSplitCard.tsx:23,50-57,116-150`
- Ghost field note: `config.recruitment.formUrl` is defined in `public/club-config.json:23` and `src/types/orsc.ts:23` but not rendered as an external link in `ContactSplitCard.tsx`.

## Connected to

- **owns:** Recruitment form validation, `submitted` confirmation panel, `poweredOff` night-sky standby view
- **owned-by:** [app-stage-router](../shell/app-stage-router.md) (`src/App.tsx:175`)
- **joins:** [club-config](../shell/club-config.md) (`recruitment`, `club.email`, `club.location`), [crt-shell-hud](../shell/crt-shell-hud.md) (`BrainTreeMark`), [live-media-plates](../assets/live-media-plates.md)
- **looks-like-but-is-not:** `ColdOpen` — `beat3_join_splitcard_0f01e09f.jpg` was the design inspiration for the split card and intro photo, but `ContactSplitCard` is a live React form over `beat0_faculty_crt`

## If you change this

- **Hits:** `/contact` and `/join` routes, recruitment open/closed UX, and accessibility/validation flows
- **Does not hit:** `ColdOpen`, `HomeCarousel`, `ProfileView`, or `NewsWatchView`

## Surfaces

| Surface | Role |
|---|---|
| Prospective student on `/contact` or `/join` | submits application or notification email, toggles CRT standby |
| `public/club-config.json:19-26` | flips `recruitment.isOpen`, cycle label, CTA text, and closed copy |

## See

- Source: [`src/components/ContactSplitCard.tsx`](../../../src/components/ContactSplitCard.tsx)
