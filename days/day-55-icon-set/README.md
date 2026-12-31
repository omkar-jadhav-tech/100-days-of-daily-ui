# Day 55: Icon Set — CARTFLOW

16 cohesive animated e-commerce & delivery icons on a strict `24×24` optical grid: Cart, Shipping Box, Delivery Truck, Price Tag, Wallet, Size Ruler, Easy Return, Wishlist Heart, Order Bell, Verified Shield, Express Bolt, Gift Box, Barcode Scan, Track Pin, Promo Coupon, Order Support. Each has a bespoke hover/tap Apple micro-animation. Controls: Stroke Weight (Light 1.5 / Regular 1.8 / Bold 2.2) and Style (Outline / Duotone) segmented controls, live updates persisted in `dailyui_day55_icons_v1`. Clicking any tile opens the Icon Inspector Sheet (96×96 preview, toggleable 24×24 Pixel Grid overlay, Replay Motion, Copy SVG → "Copied!" toast).

## Approach
- **Apple Light studio**: `#F5F5F7` canvas, `#FFFFFF` tiles with 1px hairline, ink `#1D1D1F`, Apple Blue `#0071E3` duotone accent.
- **Single-line header**: `white-space: nowrap`, `CARTFLOW Icons` + pill `16 Vectors · 24px Grid` (tabular), `<= 56px` mobile non-sticky.
- **Icons**: inline SVG `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width` variable, round caps/joins, explicit `width`/`height` (24×24).
- **Micro-animations**: CSS on SVG sub-elements, gated by hover/focus-visible/active on the tile, `transform-box: fill-box`, `prefers-reduced-motion` disables motion.
- **Segmented controls**: `gap: 8px`, `min-height: 44px`, `flex: 0 0 auto`; live stroke-width + duotone class applied to all 16 SVGs.
- **Icon Inspector Sheet**: frosted modal, 96×96 preview, toggleable 24×24 Pixel Grid overlay, Replay Motion, Copy SVG, metadata (`tabular-nums`), Esc/backdrop close + focus restore.

## Features
- 16 animated icons on 24×24 optical grid
- Stroke Weight: Light 1.5 / Regular 1.8 / Bold 2.2
- Style: Outline / Duotone
- Icon Inspector: 96×96 preview, Pixel Grid toggle, Replay Motion, Copy SVG
- Persisted stroke/style in `dailyui_day55_icons_v1`

## Assets
- Icon-only challenge: `images/.gitkeep` (no photos).

## Technical Validation
- **Storage key**: `dailyui_day55_icons_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained (inline SVGs, data-URI favicon).

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=102:17)
- **Live Demo**: `days/day-55-icon-set/` (GitHub Pages)
