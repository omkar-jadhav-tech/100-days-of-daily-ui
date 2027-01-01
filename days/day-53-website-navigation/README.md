# Day 53: Website Navigation — KOVA

Premium audio brand navigation: a floating frosted pill navbar with the single-line KOVA wordmark, Devices / Audio / Studio / Journal links, a sliding active highlight, a mega-popover on Devices/Audio with real product thumbnails, and a mobile drawer with expandable sub-menus. Sections: Hero (Kova One), Acoustic Precision, Machined Form, Design Journal.

## Approach
- **Apple Light studio**: `#F5F5F7` canvas, ink `#1D1D1F` / `#6E6E73`, primary `#0071E3`, frosted `#FFFFFF` pill with `backdrop-filter: blur(24px)`.
- **Floating pill navbar**: sticky top bar `<= 56px` mobile, single-line brand header (`white-space: nowrap`), only 4 desktop links plus a blue Pre-Order CTA with inline bag badge.
- **Sliding active indicator**: spring `cubic-bezier(0.34,1.56,0.64,1)`, measured from `offsetLeft`/`offsetWidth`, `aria-hidden`, `pointer-events:none` (decorative).
- **Mega-popover**: hovers/click on Devices or Audio opens a frosted panel below the pill (never overlapping it) with 3 product rows per trigger — Lucide icon, subtitle, real photo thumbnail. `aria-haspopup`/`aria-expanded`/`aria-controls`, Esc closes with focus restore.
- **Mobile drawer**: 52px pill, 44px hamburger→X, frosted sheet with staggered reveals, expandable Devices/Audio sub-menus; `prefers-reduced-motion` disables sliding/stagger.

## Features
- Floating frosted pill navbar with sliding active indicator
- Devices & Audio mega-popovers with product thumbnails (`kova-one-hero.jpg`, `kova-detail.jpg`)
- Mobile drawer with expandable sub-menus
- IntersectionObserver-driven active indicator; `dailyui_day53_nav_v1` persistence
- Hero / Acoustic Precision / Machined Form / Design Journal sections

## Assets
- **Real local photography** in `./images/`: `kova-one-hero.jpg`, `kova-detail.jpg`.

## Technical Validation
- **Storage key**: `dailyui_day53_nav_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained (inline Lucide SVGs, data-URI favicon).

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=141-3)
- **Live Demo**: `days/day-53-website-navigation/` (GitHub Pages)
