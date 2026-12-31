# Day 51: Press Page — Aura Audio Newsroom

The official Aura Audio newsroom & press kit in Apple Newsroom editorial style: fast-facts stat tiles, a copyable official bio, three press releases with real photography and a frosted article modal, a media-assets kit with simulated downloads, and a one-tap press contact card.

## Approach
- **Editorial Apple Light**: `#FFFFFF`/`#F5F5F7`, 1px `rgba(29,29,31,.08)` dividers, ink `#1D1D1F`, datelines `#6E6E73`, Apple Blue `#0071E3` actions. Single-line header (`Aura Audio` + Pressroom pill + Contact Press), no dark toggle, no eyebrow.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN. Inline Lucide SVGs (24×24, stroke-width 1.8), data-URI favicon, safe DOM APIs only, clipboard API with textarea fallback, defensive `localStorage`, `tabular-nums` on facts/dates/sizes.
- **Mobile-first**: ≥44px controls, gap ≥8px, `[hidden]` guard, global focus-visible, zero overlap/clipping at 320/390px; spring motion with `prefers-reduced-motion`.

## Features
- **Fast Facts**: Founded 2024 · Mumbai & Bengaluru · 120K+ Listeners · $18M Series A.
- **Official Company Bio** with one-click Copy Bio → "Copied!" + check.
- **Press releases** (Product Launch / Funding / Design Award) with real local photos; Read Release opens a frosted modal with full text and Copy Quote.
- **Media Kit**: Official Logo Pack (4.2 MB), Product Photography (4K · 28 MB), Leadership Portraits (14 MB) — Download runs a micro-progress animation → confirmation toast.
- **Media inquiries**: `press@auraaudio.in` + Copy Email + "Replies within 4 business hours" badge.

## Assets
- **Real local press photography** in `./images/`: `press-hero-mic.jpg`, `founder-portrait.jpg`, `design-lab.jpg`.

## Technical Validation
- **Storage key**: `dailyui_day51_press_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained.

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=100-432)
- **Live Demo**: `days/day-51-press-page/` (GitHub Pages)
