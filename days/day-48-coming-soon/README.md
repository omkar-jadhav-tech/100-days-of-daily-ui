# Day 48: Coming Soon — AURA ONE

A minimalist Apple/Teenage-Engineering-inspired hardware teaser for "AURA ONE", a luminous desktop spatial speaker: single-line brand header, live frosted countdown tiles anchored ~45 days ahead (never expires to zero), an interactive 3-feature sneak-peek explorer, real studio speaker photography, and a persisted VIP waitlist that morphs into an emerald confirmation card ("You're #1,429 in line").

## Approach
- **Apple Light porcelain**: `#F8F8FA` stage with pearl-blue & warm-silver radial washes, frosted cards (`rgba(255,255,255,.84)` + `backdrop-filter: blur(24px)`), ink `#1D1D1F`, Apple Blue `#0071E3` CTA, Apple Green `#34C759` confirmation. Single light theme, no toggle.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN. Inline Lucide-style SVGs and data-URI favicon; safe DOM APIs (email rendered via `textContent` only); defensive `localStorage`; countdown target from `Date.now()` + local math (no `toISOString` slicing).
- **Mobile-first**: 56px single-line header (`AURA ONE` + "Spring 2027" pill, `white-space: nowrap`); feature tabs in a scrollable nowrap rail (≥44px, gap 8px, zero overlap); levitation/light-sheen entrance with `prefers-reduced-motion` support.

## Features
- **Live countdown**: Days : Hrs : Min : Sec frosted tiles with tabular numerals, ticking every second.
- **Sneak Peek Explorer**: Spatial Acoustics · Machined Aluminum · 36-Hr Battery tabs smoothly switch the featured spec callout (arrow-key navigation included).
- **VIP Early Access Waitlist**: validated email input → animated emerald checkmark card showing your live queue spot (#1,429), one-click **Copy Invite Link** toast, and "Use another email" reset — persisted across reload.

## Assets
- **Real local studio photography**: `images/aura-one-hero.jpg` (bookshelf speaker, 143 KB, branding cropped out). No SVG device drawings.

## Technical Validation
- **Storage key**: `dailyui_day48_waitlist_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained.

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=97-473)
- **Live Demo**: `days/day-48-coming-soon/` (GitHub Pages)
