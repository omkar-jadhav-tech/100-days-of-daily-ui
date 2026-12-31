# Day 52: Logo Design — KINETA Brand Guidelines

A Swiss/Apple brand-guidelines studio for KINETA: a bespoke 3-path geometric "Kinetic Stride" SVG emblem on an exact 120×120 grid, animated specimen stage with construction-grid overlay, lockup and surface switchers with computed WCAG contrast, an optical scalability strip (16–120px), copyable palette/SVG export, and real-world mockups.

## Approach
- **Swiss Light studio**: `#F5F5F7` canvas, `#FFFFFF` specimen cards, ink `#111318`, Electric Cobalt `#0057FF`, Warm Volt `#FF5A1F`. The page itself is strictly light — the surface switcher recolours only the specimen card, never a page theme toggle.
- **Precision vector logo**: three stroked chevrons (`M20 38 L48 60 L20 82` / `M40 30 L72 60 L40 90` / `M60 22 L96 60 L60 98`, 11-unit stroke) on a 120×120 grid, built once as a reusable `<symbol>` in `currentColor`; crisp at 16px.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN. Lucide-style inline icons, data-URI favicon from the same paths, safe DOM APIs, defensive `localStorage`, WAAPI stroke-draw + spring entrances with `prefers-reduced-motion`.

## Features
- **Hero specimen stage**: Replay Animation (stroke-draw), Grid & Clearspace (1x) construction overlay (12-unit grid, circles, dashed safe zone), Lockup Switcher (Symbol / Horizontal / Stacked).
- **Surface switcher**: Porcelain Light / Electric Cobalt / Obsidian Slate with JS-computed WCAG contrast badge (17.07:1 AAA · 5.52:1 AA · 18.58:1 AAA), tabular numerals.
- **Scalability strip**: the mark rendered at exactly 16 / 32 / 64 / 120px.
- **Palette + export**: clickable swatches (`#111318`, `#0057FF`, `#F5F5F7`, `#FF5A1F`) with Copy Hex, plus Copy Logo SVG (standalone markup) → "Copied!" toasts.
- **Mockups**: real local photos with corner logo badges (display-only, no controls on photos). Surface/lockup/grid choices persist.

## Assets
- **Real local photography** in `./images/`: `runner-action.jpg`, `phone-surface.jpg`, `tote-mockup.jpg` (brand-free; runner branding cropped out).
- Logo mark itself is the precision geometric SVG described above (the one sanctioned exception to "no SVG artwork").

## Technical Validation
- **Storage key**: `dailyui_day52_brand_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained.

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=100-640)
- **Live Demo**: `days/day-52-logo-design/` (GitHub Pages)
