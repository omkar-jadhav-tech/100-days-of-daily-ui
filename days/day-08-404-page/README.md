# Day 008 — 404 Page

A clean, minimalist, mobile-first **404 Error Page** featuring a crisp `#FFFFFF` canvas, subtle vector topographic contour lines with cursor-reactive parallax, monumental gradient `404` display typography, and tactile navigation actions.

## Live Demo
- [Open Day 008 — 404 Page](./index.html)

## Design Highlights
- **Interactive Topographic Map Background:** Full-bleed inline SVG contour paths (`stroke: #D8DCE3`, `opacity: 0.45`) with subtle cursor-reactive parallax on desktop (respects `prefers-reduced-motion` and touch devices).
- **Monumental Gradient `404`:** Fluid `clamp(112px, 24vw, 310px)` typography with `linear-gradient(196.22deg, #0765E3 -82.85%, #AE01FF 180.19%)` text fill.
- **Refined Copy & Hierarchy:** Clear error messaging with balanced measure and a subtle `SECTOR 404 · OFF THE MAP` coordinate tag.
- **Unified Tactile Actions (`44px+` Touch Targets):**
  - Primary CTA (`← Back to Home Page`) with a gradient arrow badge and smooth hover lift/slide.
  - Secondary Action (`Go Back`) using `window.history.back()` with a safe fallback to `../../`.

## Tech Stack
- HTML5 (semantic structure, inline SVG)
- CSS3 (mobile-first responsive layout, fluid `clamp()` typography, CSS custom properties)
- Vanilla JavaScript (lightweight `mousemove` parallax & history navigation)

## Figma Design

[View Figma Design](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-1655)
