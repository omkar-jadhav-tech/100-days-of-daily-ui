# Day 010 — Social Share

Premium Apple Light social-share experience for the Daily UI Challenge: a
centered editorial article card whose primary action opens a frosted-glass
share sheet with two live share formats, real share intents, one-click copy
with a toast, and a persisted share counter.

**Live demo:** <https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-10-social-share/>
**Figma design:** <https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-2073>

## What it does

- **Editorial article card** — “Why Quiet Interfaces Feel Effortless” by
  Omkar Jadhav (Dec 2026) with the saved vibrant 2496×1664 ribbon cover
  (`images/article-cover.png`, zero external URLs; shown at `3 / 2`), a
  two-line excerpt, and an italic quotable snippet block —
  *“Great design removes every ounce of friction until only the action remains.”* —
  whose **“Share this snippet”** hint opens the share sheet directly in
  Quote Snippet mode.
- **Bottom action bar** (44px+ touch targets) — Like/heart and Bookmark
  toggles persisted in `localStorage`, a live `tabular-nums` share count
  (starts at 128, increments and persists on copy/share), and a prominent
  Apple-blue **Share** pill in the thumb-reach right zone.
- **Responsive share sheet** — on mobile (< 768px) it is a native iOS-style
  slide-up bottom sheet (`max-height: 85vh`) with a 36×5px drag handle and
  `28px 28px 0 0` top radius; on desktop it becomes a centered
  macOS/iPadOS frosted-glass popover (`width: 420px`, `24px` radius) over a
  `blur(8px)` translucent backdrop. It closes via Esc, backdrop click, or
  the close button, and returns focus to the control that opened it.
- **Segmented control — Link & Photo | Quote Snippet** with a sliding white
  capsule. Segmented switching updates the live preview card (cover
  thumbnail + title + short link vs. a styled quote card), the copy-field
  contents, and every destination URL.
- **Working share destinations** — WhatsApp (`wa.me`), X/Twitter intent,
  LinkedIn `share-offsite`, Telegram `t.me/share`, and Email (`mailto:`),
  plus **More**, which uses the Web Share API (`navigator.share`) when
  available and gracefully copies the link with a toast on desktop
  browsers without a native sheet.
- **One-click copy** — the Copy button flips to a green **“Copied!”**
  checkmark state and fires an Apple-style floating frosted toast;
  clipboard failures fall back to select-and-notify.
- **Strict single Apple Light theme** — porcelain canvas (`#F5F5F7`),
  pure-white elevated surfaces, System Blue (`#0071E3`) primary actions,
  Apple Green (`#34C759`) only for the copied confirmation, and rose
  (`#FF3B30`) only for active Like. No dark/light toggle exists anywhere.

## Design system

- Typography: `-apple-system, BlinkMacSystemFont, "SF Pro Display",
  "SF Pro Text", "Inter", sans-serif`; headings tracked at `-0.025em`;
  ink `#1D1D1F`, secondary slate `#6E6E73`.
- Surfaces: `24–28px` radii, hairline borders (`rgba(0,0,0,0.06)`),
  layered ambient shadows; frosted glass
  (`rgba(255,255,255,0.82)` + `blur(28px) saturate(180%)`) for the sheet
  and toast.
- Motion: transform/opacity only with a springy Apple ease, fully disabled
  under `prefers-reduced-motion`.
- Icons: every inline SVG carries explicit `width`/`height` attributes
  with a uniform `1.75px` stroke.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic article card + share sheet markup |
| `styles.css` | Apple Light design system, responsive sheet/popover, toast |
| `script.js` | Sheet open/close, segmented modes, share intents, copy, `localStorage` like/bookmark/share-count |
| `images/article-cover.png` | Saved vibrant ribbon cover artwork (2496×1664, displayed at 3:2) |
| `screenshots/preview.png` | Desktop 1440×900 capture with the share popover open |

Pure HTML5/CSS3/Vanilla JS — no build step, no external dependencies.

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000/days/day-10-social-share/
```

Designed in Figma first (Desktop — 1440px and Mobile — 390px frames in the
linked file), then implemented as a mobile-first static page and verified
in-browser at 320×568, 390×844, and 1440×900.
