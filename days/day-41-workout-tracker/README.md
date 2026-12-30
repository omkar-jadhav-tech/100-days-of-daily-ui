# Day 41: Workout Tracker — Forge

A light Apple Fitness / Hevy-style training tracker with animated weekly activity rings, a scroll-snap routine switcher, a live set logger with personal-record badges, and a sticky session bar with a self-starting rest timer.

## Approach
- **Apple Fitness / Hevy Light**: `#F5F5F7` canvas, frosted white cards (`rgba(255,255,255,.94)`, 1px `rgba(29,29,31,.07)` border, 20–24px radius, soft shadows), ink `#1D1D1F`, secondary `#6E6E73`, Move Coral `#FF3B30`, Exercise Emerald `#34C759`, Sessions Blue `#0071E3`. Single light theme, no toggle.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN or runtime libraries. Inline Lucide-style SVG icons (24×24, stroke-width 1.8) and an inline SVG data-URI favicon. Safe DOM APIs (`createElement`/`textContent`) throughout; defensive `localStorage` in try/catch; local-timezone date keys (no ISO-string date slicing).
- **Mobile-first**: 320px with no horizontal overflow; ≥1024px two-column workspace (rings + rest + chart left, logger right).

## Features
- **Animated 3-ring weekly activity card**: concentric SVG rings (Workouts of 5, Total Volume of 20,000 kg, Active Time of 150 min) animate in on load via `stroke-dashoffset` and update live as sets are completed.
- **Routine carousel**: horizontal scroll-snap cards — Push Day (Chest & Triceps), Pull Day (Back & Biceps), Leg Day (Quads & Glutes), Full Body (Power Circuit) — with prev/next arrows, tap-to-switch, per-routine set progress, and 4 exercises each (3 starting sets).
- **Set logger**: editable kg/reps inputs, springy check buttons, per-exercise "+ Add set". Completing a set updates rings, volume, and chart, auto-starts the workout clock on the first set, and starts the rest timer. Beating the stored best lift for an exercise earns a gold **PR** badge (header pill + amber check) and updates the best.
- **Rest timer**: 60/90/120s presets (also a tap-to-cycle preset in the sticky bar), animated SVG ring, +15s and Skip. Completing a set auto-starts it at the selected preset (90s default); finishing plays a soft chime and vibrates where supported.
- **Sticky session bar**: ≤58px on mobile above the safe area (44px+ touch targets), ticking workout `mm:ss`, live total volume, mini rest ring with countdown, play/pause, +15s, Skip.
- **7-day volume chart**: hand-built SVG Mon–Sun bars for the current week, today highlighted in coral, computed from the stored daily volume log. The first week is seeded with plausible past-day volumes so the chart is never flat; today updates live as sets are logged/undone or edited.
- **Persistence**: everything (routine sets, bests/PRs, daily volumes, elapsed time, timer presets) survives reload under `dailyui_day41_workout_v1`. Timers resume from stored timestamps; the workout clock rolls over at local midnight. "Reset week" reseeds.

## Accessibility
- `tabular-nums` on all numbers, ≥44px touch targets, visible focus rings, `aria-live` announcements for set/PR/rest events, labelled controls, and full `prefers-reduced-motion` support.

## Assets
- No photography. Icons and favicon are inline SVG; typography is the native system stack.

## Technical Validation
- **Storage key**: `dailyui_day41_workout_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained (HTML/CSS/JS only).

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=83-11)
