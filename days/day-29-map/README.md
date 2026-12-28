# Day 29 — Map

Apple Maps Light Mumbai City Explorer — a custom SVG vector map (zero external tiles or keys) featuring 7 Mumbai landmarks with pan/zoom, frosted-glass search and category pills, place detail sheets with localStorage persistence, and animated SVG route directions.

## Features
- **Apple Light Frosted-Glass Aesthetic:** Porcelain `#F5F5F7` canvas with `#007AFF` / `#5856D6` / `#34C759` ambient radial tints, `backdrop-filter: blur(28px) saturate(180%)` translucent surfaces, crisp `1px` specular borders, and SF-Symbols-style inline SVG icons (`1.9px` rounded strokes).
- **Custom SVG Vector Map:** Simplified Mumbai coastline and landmass drawn entirely in SVG — no external map tiles, no API keys, zero network dependencies.
- **7 Mumbai Landmark Pins:** BKC (Business District), Bandra (Neighborhood), Marine Drive (Seafront), Gateway of India (Landmark), Colaba (Neighborhood), Juhu Beach (Beach), Powai Lake (Nature). Each pin is clickable to open a Place Detail sheet.
- **Pan / Zoom:** Drag to pan, `+` / `−` buttons to zoom, Recenter to reset. Smooth transform with clamp boundaries.
- **Frosted UI Overlay:** Search bar ("Search Mumbai") and category pills (`All`, `Cafes`, `Parks`, `Studios`, `Transit`) — each pill a `44×44px` minimum touch target.
- **Place Detail Sheet:** Bottom sheet with place name, category, description, Directions action, and a `Save` toggle persisted in `localStorage` (key `dailyui_day29_saved_places`) — saved pins highlight on the map.
- **Directions Panel:** Drive / Walk toggle with animated SVG route curve, distance (km) and ETA (min).
- **Responsive:** Works at `320×568`, `390×844`, and `1440×900` with zero horizontal overflow.
- **Accessibility:** ARIA labels, `tabular-nums` for numbers, `prefers-reduced-motion` respected for all animations.

## Design Tokens
- **Canvas:** `#F5F5F7` (with `#007AFF` / `#5856D6` / `#34C759` radial ambient tint)
- **Primary Text:** `#1D1D1F`
- **Secondary Text:** `#6E6E73`
- **Accent Blue:** `#007AFF`
- **Success Green:** `#34C759`
- **Frosted Backdrop:** `blur(28px) saturate(180%)`
- **Touch Targets:** `44×44px` minimum

## Live Demo
https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-29-map/

## Figma Design
https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=46-3
