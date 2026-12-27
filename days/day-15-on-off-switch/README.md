# Day 15 — On/Off Switch

An Apple Light HomeKit-style on/off switch panel, built as a fully working vanilla HTML5 / CSS3 / JavaScript app with no build step. Designed in the *Daily UI 013–027* Figma collection.

![Day 15 — On/Off Switch preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 15 frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=3-5)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-15-on-off-switch/
- **Repository path:** `days/day-15-on-off-switch/`

## Design approach

A HomeKit-style control panel on the Apple Light porcelain canvas: six device tiles (Lamp, Climate, Focus, EV, Audio, Lock), each with its own switch, in the familiar frosted-card language. Turning a device on lights an ambient glow behind its tile so the whole panel reads at a glance, and the header summarises how many devices are active and what they draw.

## Features

- **6 devices** — Lamp, Climate, Focus, EV, Audio, and Lock, each with its own tile and switch.
- **Spring toggles** — switch motion uses `cubic-bezier(0.34, 1.56, 0.64, 1)` for a tactile overshoot.
- **Ambient glows** — each active device casts a soft glow in its own colour.
- **Live summary** — "X of 6 active" count plus total power draw, updated on every toggle.
- **Scene actions** — **All Off** turns every device off; **Evening Scene** applies the evening preset.
- **Persistence** — device state is saved in `localStorage` (`dailyui-day15-state-v1`).

## Tech

Vanilla HTML5, CSS3, and JavaScript — no frameworks, no build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic markup for the device tiles, switches, and scene actions |
| `styles.css` | Apple Light panel system, spring toggles, and ambient glows |
| `script.js` | Device state, power-draw summary, scenes, and persistence |
| `images/` | Reserved for day-local images (currently empty) |
| `screenshots/preview.png` | Verified desktop screenshot |

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8000
# open http://localhost:8000/days/day-15-on-off-switch/
```
