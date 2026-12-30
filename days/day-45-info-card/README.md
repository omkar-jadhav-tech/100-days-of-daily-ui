# Day 45: Info Card — Meridian Estates

A modern architectural home quick-glance info card (Apple Maps / luxury editorial real-estate snippet): a 3-home listing switcher, scroll-snap photo carousel with real local photography, persisted Save/Heart, a 4-stat architectural strip, collapsible Key Highlights, and a frosted Book Private Tour sheet with date/time slots and animated confirmation.

## Approach
- **Apple Light**: `#F5F5F7` canvas, frosted `#FFFFFF` showcase card (`rgba(255,255,255,.9)` + blur, 1px `rgba(29,29,31,.07)` hairline, soft depth shadow), ink `#1D1D1F`, secondary `#6E6E73`, Apple Blue `#0071E3` CTA, emerald `#2E7D4F` "Available" pill. Single light theme, no toggle, no challenge eyebrow.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN or runtime libraries. Inline Lucide-style SVGs (24×24, stroke-width 1.8) and an inline SVG data-URI favicon. Safe DOM APIs (`createElement`/`textContent`) throughout; defensive `localStorage` in try/catch; local-timezone dates (no ISO-string slicing).
- **Mobile-first & uncluttered**: compact 48px single-line header; single segmented switcher row (short labels on mobile); 2×2 stat grid on narrow screens → 4×1 on desktop; spring `cubic-bezier(0.34, 1.56, 0.64, 1)` motion with `prefers-reduced-motion` support; every control ≥44px, `flex: 0 0 auto`, zero overlap at 320/390px.

## Features
- **3 curated homes**: Malabar Glass Villa (₹6.40 Cr), Alibaug Courtyard (₹3.85 Cr), Bandra Penthouse (₹9.75 Cr) — switching updates title, address, price, stats, Walk/Transit pills, and photos.
- **Photo carousel**: slide stage with Prev/Next Lucide chevrons, dot indicators + counter, touch swipe, "Available" badge, spring Save/Heart persisted per home.
- **4-stat strip**: sq ft, Beds, Baths, Built year with tabular numerals.
- **Book Private Tour**: frosted sheet, next-7-days local date picker + time slots → animated green checkmark confirmation with Reschedule/Cancel; bookings persist.

## Assets
- **Real local photography** in `./images/` (6 photos: exterior + interior per home, 260–405 KB each, `object-fit: cover`). No SVG house artwork.
- Icons/favicon inline SVG; native system font stack.

## Technical Validation
- **Storage key**: `dailyui_day45_info_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained (HTML/CSS/JS only).

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=97-3)
- **Live Demo**: `days/day-45-info-card/` (GitHub Pages)
