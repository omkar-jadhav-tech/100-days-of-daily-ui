# Day 21 — Home Monitoring Dashboard

An Apple Light frosted-glass smart-home monitoring dashboard (`#F5F5F7` canvas, translucent cards, `#0071E3` / `#34C759` / `#FF9500` system accents, and crisp `tabular-nums` telemetry), built as a fully working vanilla HTML5 / CSS3 / JavaScript app with no build step. Designed in the *Daily UI 013–027* Figma collection.

![Day 21 — Home Monitoring Dashboard preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 21 Desktop frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=13-9)
- [Day 21 Mobile frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=13-10)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-21-home-monitoring-dashboard/
- **Repository path:** `days/day-21-home-monitoring-dashboard/`

## Features

- Top live system status bar with active device count, security state (`Security Armed` / `Entry Unlocked`), live wattage draw (`kW`), and interactive room filter pills (**All Rooms**, **Living Room**, **Bedroom**, **Kitchen**, **Entry**).
- Interactive SVG circular climate thermostat dial (`18°C–28°C`) supporting pointer/mouse dragging, keyboard arrow keys, `−` / `+` stepper buttons, and **Cool / Eco / Auto** mode switching.
- Live **Front Door Camera** card with local vector porch scene (`images/front-door-cam.svg`), real-time ticking HH:MM:SS timestamp, **Snapshot** toast capture, and synchronized **Lock / Unlock Door** control.
- Animated SVG **Energy Usage** ring updating live kWh, budget percentage, and device wattage draw dynamically.
- Five room device tiles with iOS-style spring toggles (`aria-checked`) and full state persistence in `localStorage`.
