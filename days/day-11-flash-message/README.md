# Day 11 — Flash Message

Apple iCloud-inspired **light glassmorphism** upload interface with automatic Success and Error flash messages, SF-style layered icons, a Dynamic Island floating toast, a Retry recovery flow, and real drag-and-drop file validation — built in pure HTML, CSS, and vanilla JavaScript.

![Day 11 — Flash Message preview](screenshots/preview.png)

## Figma design

[View the Figma design](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-2244) — Desktop (1440) and Mobile (390) frames in a single new file, *Daily UI 011 — Flash Message*.

## Features

- **Cloud Sync drop zone** — a frosted-glass card with a layered cloud-upload icon, the title *Cloud Sync*, and the subtitle “Drop files to upload · Max 25 MB each”. Click to browse or drag and drop real files onto it (native `<input type="file" multiple>`; keyboard accessible with 44px+ targets).
- **Automatic Success & Error outcomes on load** — directly below the drop zone, two flash cards animate through a realistic upload progress (~1s) and settle into:
  - *Upload Complete* — `Portfolio-Case-Study.pdf · 18.4 MB synced to Cloud`, role `Just now`, with **View File** and a dismiss ✕.
  - *Upload Failed* — `4K-Showreel-Export.mov exceeds the 25 MB limit or connection dropped`, with a tactile **Retry** pill and a dismiss ✕. The error icon performs a subtle shake on settle.
- **Retry recovery** — clicking **Retry** runs an inline 0% → 100% progress bar and smoothly transitions the card into the emerald Success state, firing a toast confirmation.
- **Dynamic Island floating banner** — a dark frosted pill fixed at the top-centre that slides down whenever an outcome settles, a file finishes, Retry completes, or **View File** is tapped. It auto-dismisses with a thin countdown line that pauses on hover/focus. On first load it appears exactly once.
- **Real file handling** — dropping/selecting real files queues them with their real names and formatted sizes:
  - Files **> 25 MB** genuinely fail with “exceeds the 25 MB limit”.
  - Normal files automatically alternate outcomes (Success → Failed → Success…) so both flash states are reachable from a single real interaction, each with its own dismissible card and Retry.
- **Reduced motion** — `prefers-reduced-motion` shows final settled states immediately and calms all animations.

## Design system — Apple Light glass

- Single locked light theme: porcelain canvas `#F5F5F7` with ultra-subtle ambient mesh glows (Apple Blue `#0071E3` behind the upload zone, Apple Green `#34C759` behind Success, Coral Red `#FF3B30` behind Error). No theme toggle, no dark-mode overrides.
- Frosted cards: `rgba(255,255,255,.80)` with `backdrop-filter: blur(28px) saturate(180%)`, a bright hairline border, soft shadow, and 24px radius.
- Typography: the SF system stack, tight −0.02em tracking, ink `#1D1D1F` / secondary `#6E6E73`, and `tabular-nums` on sizes, percentages, and timestamps.
- **SF-Symbols-inspired icons** — inline SVGs (1.9px rounded stroke, explicit `width`/`height` on every `<svg>`) inside tinted squircle/circle badges with an inner highlight: `icloud.and.arrow.up`, `checkmark.circle`, cloud-slash / `exclamationmark.triangle`, `doc.text`, `arrow.clockwise`, `xmark`, and `arrow.up.right`.

## Responsive

- Single column below 768px, two-column outcome grid at ≥768px.
- Fluid `clamp()` padding, `min-width: 0` flex text, and `overflow-wrap: anywhere` on long filenames keep everything clean down to 320px with zero horizontal overflow.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic markup: drop zone, queue, outcome cards, Dynamic Island toast |
| `styles.css` | Apple Light glass system, ambient glows, animations, responsive layout |
| `script.js` | Upload progress, outcome alternation, >25 MB validation, Retry recovery, toast timer |
| `screenshots/preview.png` | Desktop (1440×900) settled-state screenshot |

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000/days/day-11-flash-message/
```
