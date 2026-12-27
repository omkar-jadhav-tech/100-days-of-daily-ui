# Day 14 — Countdown Timer

A faithful recreation of the Figma countdown design (node `695-9`), rebuilt as a fully working vanilla HTML5 / CSS3 / JavaScript timer with no build step. Designed in the *Daily UI 013–027* Figma collection.

![Day 14 — Countdown Timer preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 14 frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=1-4)
- **Source inspiration:** [100 Daily UI Challenge (Community) — node 695-9](https://www.figma.com/design/blSxeddykheEYr6U9TlfXl/100-Daily-UI-Challenge--Community-?node-id=695-9)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-14-countdown-timer/
- **Repository path:** `days/day-14-countdown-timer/`

## Design approach

The screen recreates the reference frame exactly: the dark `#111217` canvas, the violet `#9013FE` progress ring, the outlined STOP / START controls, and the "LDN 05:45 PM" Roboto label. On top of that faithful shell sits a real timer engine — every duration is tracked by timestamp rather than by counting ticks, so pause, resume, and tab-switching stay accurate.

## Features

- **Faithful recreation of Figma 695-9** — `#111217` background, `#9013FE` ring, outlined STOP/START buttons, and the LDN 05:45 PM Roboto label.
- **Timestamp-based countdown** — Start / Pause / Resume / Reset, with the remaining time computed from a target timestamp so it never drifts.
- **Presets** — 5:45, 10m, 25m, and 1h one-tap durations.
- **Custom duration** — set any hours / minutes / seconds value.
- **Ring progress** — the violet ring drains smoothly as time elapses.
- **Time's up state** — a clear finished state when the countdown reaches zero.
- **Sound** — a WebAudio beep signals completion.
- **Persistence** — timer state is saved in `localStorage`.

## Tech

Vanilla HTML5, CSS3, and JavaScript — no frameworks, no build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic markup for the timer display, ring, presets, and controls |
| `styles.css` | Dark Figma-faithful theme, ring, and controls |
| `script.js` | Timestamp-based countdown engine, presets, custom input, beep, and persistence |
| `images/` | Reserved for day-local images (currently empty) |
| `screenshots/preview.png` | Verified desktop screenshot |

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8000
# open http://localhost:8000/days/day-14-countdown-timer/
```
