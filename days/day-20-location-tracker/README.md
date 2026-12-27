# Day 20 — Location Tracker

A faithful recreation and interactive expansion of the *Day 20 — Location Tracker* live map & courier route interface (`Where is everyone?`, teal street vector backdrop, vibrant pulsing `#104C97` / `#FF6347` route pins, `Alison Mcferry` courier trip card, and segmented bottom navigation), built as a fully working vanilla HTML5 / CSS3 / JavaScript app with no build step. Designed in the *Daily UI 013–027* Figma collection.

![Day 20 — Location Tracker preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 20 Desktop frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=13-6)
- [Day 20 Mobile frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=13-7)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-20-location-tracker/
- **Repository path:** `days/day-20-location-tracker/`

## Features

- Interactive pulsing map pins and beacon quick-chips (**Adam Street**, **Balfe Street**, **Grafton Plaza**, **Camden Hub**) that smoothly pan the map, redraw the SVG route path, and update live target telemetry.
- Live telemetry readout (`Distance`, `ETA`, `Battery`, `Signal`, `Coordinates`) formatted with `font-variant-numeric: tabular-nums`.
- Synchronized route origin/destination inputs (`From`, `Destination`, and trip card fields) with Search / Enter route recalculation and `BACK` reset.
- Floating `Ping` target button with live status feedback and interactive bottom navigation tabs (`Home`, `Transit`, `Saved`, `Profile`).
- Local vector street maps and courier avatar stored under `images/` (zero external image requests).
