# Day 34 — Car Interface Cockpit

A car interface cockpit (speedometer, drive modes, climate, media and navigation) built with pure vanilla HTML5, CSS3 and JavaScript — no frameworks, no CDNs, no webfonts.

**Live Demo:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-34-car-interface/ (projected slug)

## Source design

Recreated from the Figma master file:

https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=66-3

(node link updated later)

## Design approach

Mobile-first vertical cockpit adapted to a framed desktop layout:

- **Mobile (320 / 390):** single column, full-bleed — status bar row (signal / battery / time), speedometer arc SVG (big speed + unit), drive mode pills (Eco / Comfort / Sport), estimated range, climate temperature with −/+ buttons (16–28 °C), fan / seat / lights toggles, media strip (prev / play-pause / next + progress bar), nav destination + ETA, plus Accelerate / Brake demo triggers.
- **Desktop (768 / 1440):** framed cockpit — left gauge cluster (speedometer arc + range), center control cards (climate, media, nav), right vehicle visual / status rail.

## Features

- **Drive Mode switching** — Eco / Comfort / Sport changes the accent color and simulates a speed / range recalculation (range factor differs per mode).
- **Accelerate / Brake demo** — smoothly animates the speedometer needle / arc and recalculates range.
- **Climate** −/+ buttons increment/decrement 16–28 °C with tabular numerals; glow when active (≥ 23 °C).
- **Media** — Play / Pause toggles the media state icon; Next / Prev advance the track title; progress bar animates while playing.
- **Navigation** — destination + ETA display.
- **Persistence** — drive mode, temperature, media state and toggles saved to `localStorage` under `dailyui_day34_cockpit`, restored on load. Storage access wrapped in try/catch so the page still works if storage is unavailable.
- **Animated loading** of gauges on first paint.
- **Accessibility / safety** — safe DOM APIs only (`createElement` / `textContent`, no untrusted `innerHTML`), explicit `width`/`height` on every `svg`/`img`, inline SVG data-URI favicon, `tabular-nums` on speeds / range / temps / percentages / counts, 44 px touch targets, `prefers-reduced-motion` respected, zero overflow at 320 / 390 / 768 / 1440.

## Design tokens

| Token | Value |
| --- | --- |
| Page background | `#ffffff` |
| Surface | `#f4f6f9` / `#eef2f7` |
| Ink | `#14213d` |
| Ink dim / muted | `#5b6779` / `#93a0b1` |
| Lines | `#dbe3ec` |
| Accent | `#2f6ff5` (glow 18% opacity) |
| Accent Eco | `#2f6ff5` |
| Accent Comfort | `#6c9a3b` |
| Accent Sport | `#d94848` |
| Radius | cards 14px, pills 999px |
| Touch target | 44 px |
| Headings | `"Inter", "SF Pro Display", -apple-system, sans-serif` |
| Body | `"Inter", "SF Pro Text", -apple-system, sans-serif` |

Fonts are referenced by stack only — nothing is downloaded.

## Responsive behaviour

- **Mobile (320 / 390):** single full-bleed column.
- **Desktop (≥768px):** framed cockpit — left gauge cluster, center control cards, right vehicle rail.
- Verified overflow-free at 320 px, 390 px, 768 px and 1440 px widths.

## Files

- `index.html` — markup (inline SVG data-URI favicon, status bar, speedometer SVG, controls, media, nav)
- `styles.css` — mobile-first CSS, desk-top framed layout, reduced-motion rules
- `script.js` — speed/range simulation, drive modes, climate, toggles, media, persistence (`node --check` clean)
- `images/speedometer.svg` — vehicle/speedometer illustration used via `<img width height>`
- `README.md` — this file

## Persistence key

`dailyui_day34_cockpit` — JSON: `{ mode, temp, fan, seat, lights, mediaPlaying, mediaTrack, range }`
