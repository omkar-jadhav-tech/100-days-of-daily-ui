# Day 34 — Car Interface

A car cockpit / vehicle interface: live navigation map with turn-by-turn guidance,
speed telemetry with an animated ring, drive modes, speed and climate controls,
quick toggles, and a now-playing media bar. Built mobile-first as a portrait
touch panel; on desktop it becomes a landscape cockpit with the map on the left
and a docked navy control rail on the right.

- **Live Demo:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-34-car-interface/
- **Figma:** https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=66-3

## Approach

- Single self-contained page: `index.html` + `styles.css` + `script.js`, no
  frameworks, no runtime CDN or external URLs of any kind.
- Mobile-first (`320px`–`390px` portrait): compact status bar, map viewport at a
  fixed proportional height (`46dvh`, minimum `320px` — never collapses), then
  the navy telemetry/control panel in normal document flow. No sticky or fixed
  overlays cover controls; the only map overlays are the non-interactive
  turn-by-turn pill/destination chip (`pointer-events:none`) and the locate
  button itself.
- Desktop (`≥1024px`): two-column cockpit grid — wide map (~62%) on the left,
  docked navy rail on the right with the vehicle, telemetry, mode, speed,
  climate, toggle and media cards; designed to fill `1440×900` with no void.
- All touch targets are at least `48px` tall on mobile. Layout uses `position:
  relative` throughout, so nothing can overlap or overflow its neighbours.

## Source fidelity (Figma node 899:0)

Re-inspected read-only via Figma `get_design_context`
(file `blSxeddykheEYr6U9TlfXl`, node `899:0`). Tokens carried into the build:

- Map surface `#F7F8F9`; route/close gradient `#3023AE → #696BF5` (used for the
  route, turn pill, speed ring, active states and media controls).
- Navy panels `#202437` / `#2A2F47`; muted text `#525572` (lightened only where
  it sits on navy, for contrast).
- Roboto-first system font stack with `font-variant-numeric: tabular-nums`.
- Content anchors: clean clock time (`16:24` in the source; live clock in the
  build), **78 kmh** default speed, **305 km** comfort range, **ETA 3 hr 47 min**,
  and the turn-left-in-**2.3 km** manoeuvre pill.

## Features

- **Telemetry:** big speed numeral inside an SVG arc ring driven by
  `stroke-dashoffset`; range and ETA recalculate live from speed and drive mode
  (Eco `340 km` > Comfort `305 km` > Sport `262 km` base, derated above 80 km/h).
- **Drive modes:** Eco / Comfort / Sport pills (≥56px) with icons, `aria-pressed`
  state, and a mode note describing range/response.
- **Speed:** styled `0–140 km/h` range slider plus Brake / Accelerate steppers
  (±10 km/h); slider, ring, numeral, range and ETA all stay in sync.
- **Climate:** 16–28 °C stepper with tabular readout, buttons disabled at the
  bounds, plus Low/Med/High fan segmented control.
- **Quick toggles:** AC, Lights and Lock with active glow; the lock button swaps
  the Lucide lock/unlock icon and its state label.
- **Now playing:** prev / play-pause / next with progress bar that ticks while
  playing and cycles through three tracks; icons swap between play and pause.
- **Persistence:** state (mode, temperature, fan, toggles, media track/progress,
  speed) is saved defensively to `localStorage` under `dailyui_day34_cockpit`
  and restored on load; invalid values fall back to defaults.
- **Motion:** `prefers-reduced-motion` disables the position-marker pulse and
  transitions.
- **Icons:** authentic Lucide icons (see provenance below), inlined with
  `width`/`height` attributes, `stroke-width="1.8"` and a 24-unit viewBox.

## Assets & provenance

- **Lucide icons (vendored inline):** downloaded at build time from
  `https://unpkg.com/lucide-static/icons/<name>.svg` (lucide-static v1.96.0,
  ISC licence), HTTP 200 verified, and the inner path markup inlined directly
  into `index.html`. Icons rendered: `play`, `pause`, `skip-forward`,
  `skip-back`, `volume-2`, `thermometer`, `snowflake`, `fan`, `wind`,
  `lightbulb`, `lock`, `unlock`, `map-pin`, `locate-fixed`,
  `sliders-horizontal`, `gauge`, `car`, `flag`, `route`, `corner-up-left`,
  `clock`, `leaf`, `zap`, `minus`, `plus`, `signal`, `wifi`, `battery-medium`,
  `fuel` — all Lucide-original paths.
- **Cockpit photo:** `images/cockpit.jpg` — Unsplash
  `https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=900&auto=format&fit=crop`
  (driver's hand on the steering wheel, dashboard and sunset ahead). Downloaded
  via curl (HTTP 200, ~66 KB) and visually verified clean / non-watermarked.
  Used only as the small vehicle-status card thumbnail (`object-fit:cover`).
- **Map:** crisp hand-built inline SVG vector map (800×620 viewBox) — blocks,
  cased roads, park and river, the `#3023AE → #696BF5` gradient route with glow
  underlay, pulsing position marker and destination pin.
- **Favicon:** inline SVG data-URI only. No external fonts, scripts, styles or
  images are loaded at runtime.

## Files

- `index.html` — markup, inline SVG map and inlined Lucide icons
- `styles.css` — mobile-first layout, desktop cockpit grid, controls styling
- `script.js` — vanilla JS: telemetry maths, climate, toggles, media, persistence
- `images/cockpit.jpg` — vehicle-status thumbnail (Unsplash, see above)

Open `index.html` directly in a browser — no build step required.
