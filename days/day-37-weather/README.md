# Day 37 — Weather (Light Atmospheric Dashboard)

**Title:** Apple Weather Light Atmospheric Dashboard  
**Category:** Weather / Atmospheric Telemetry  
**Date:** 29 Dec 2026

- **Live Demo:** [https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-37-weather/](https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-37-weather/)
- **Figma Design:** [https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-3](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-3)

## Approach

Designed as an Apple Weather inspired light atmospheric bento dashboard grounded on a `#F5F5F7` porcelain canvas. Translucent frosted glass cards (`rgba(255, 255, 255, 0.74)` with `backdrop-filter: blur(28px) saturate(180%)` and crisp hairline borders) layer over a non-distracting HTML5 ambient canvas that softly shifts radial color washes and micro particles per city condition while keeping `#1D1D1F` typography legible.

- **Desktop Bento Grid:** Balanced two-column architecture pairing the Hero atmospheric summary and 7-Day Forecast on the left with the interactive Hourly Bezier Spline and 6-card Atmospheric Metrics cluster on the right.
- **Responsive Mobile Flow:** Adapts into a 2×2 city switcher grid and single-column bento stack down to 320px viewports with `>= 44px` interactive targets and `tabular-nums` (`tnum`) alignment across all temperatures, speeds, and timestamps.
- **Zero External Runtime Dependencies:** Pure HTML, CSS, and Vanilla JavaScript with all Lucide icons inlined directly as SVGs (`stroke-width="1.8"`).

## Features

- **4-City Switcher (`Mumbai`, `Pune`, `Manali`, `London`):** Instant switching with live condition chips, active frosted states, `aria-pressed` semantics, and synchronized ambient background palettes (Coastal Showers, Clear & Bright, Alpine Snow, Cool Overcast).
- **°C / °F Unit Toggle:** Segmented pill toggle that recalculates every temperature readout (city pills, hero temperature, feels-like, high/low, dew point, hourly spline points & slots, and 7-day range bars) as well as wind speeds (`km/h` ↔ `mph`) and visibility (`km` ↔ `mi`).
- **Interactive Hourly Temperature SVG Spline:** Smooth Catmull-Rom-to-Cubic-Bezier SVG curve with gradient area fill, pointer scrubbing, hover/click selection, keyboard arrow navigation, vertical cursor hairline, and live focus badge (`Time · Temp · Rain %`).
- **7-Day Forecast List:** Weekly rows featuring day labels, inlined Lucide weather icons, rain probability indicators, and proportionally scaled temperature range bars anchored to each city's 7-day min/max span.
- **Atmospheric Metric Bento Cards:**
  - **Air Quality (AQI):** Numeric index, status pill, PM2.5 reading, and gradient scale thumb.
  - **UV Index:** Numeric index, severity badge, spectrum meter thumb, and sun-safety guidance.
  - **Humidity:** Percentage, live unit-converted dew point badge, and saturation progress bar.
  - **Wind & Compass:** Wind speed, gusts, cardinal bearing, and an animated rotating compass needle (`transform: rotate(...)`).
  - **Visibility & Pressure:** Dual telemetry readout with atmospheric notes.
  - **Daylight Arc:** Quadratic Bezier solar path with dynamic progress stroke and sun position marker between sunrise and sunset.
- **`localStorage` Persistence:** Persists selected city and unit preference under `day37_weather_prefs` with defensive JSON parsing and strict allowlist validation.
- **Accessibility & Motion Safety:** `aria-live="polite"` status updates, keyboard-accessible hourly slots, and full `prefers-reduced-motion` support (halts canvas particle animation and transitions).

## Assets & Provenance

- **Icons:** Inlined authentic Lucide SVG icons (`sun`, `cloud`, `cloud-sun`, `cloud-rain`, `cloud-drizzle`, `cloud-snow`, `moon`, `map-pin`, `clock`, `calendar`, `thermometer`, `droplets`, `wind`, `gauge`, `eye`, `sunrise`, `sunset`, `umbrella`, `navigation-2` compass needle) rendered at `stroke-width="1.8"`.
- **Favicon:** Inline SVG data URI in `<head>` (zero external requests).
- **Typography:** Native system font stack (`-apple-system`, `BlinkMacSystemFont`, `SF Pro Display`, `SF Pro Text`, `Segoe UI`, `Roboto`).

## Technical Verification

- **Syntax Validation:** `node --check script.js`
- **Persistence Key:** `day37_weather_prefs` (`{ "city": "mumbai" | "pune" | "manali" | "london", "unit": "C" | "F" }`)

## Files

| File | Purpose |
|---|---|
| `index.html` | Semantic light atmospheric dashboard markup and inlined Lucide SVGs |
| `styles.css` | Porcelain `#F5F5F7` theme, frosted glass bento styling, responsive grids, reduced-motion rules |
| `script.js` | City dataset, unit conversion, Cubic Bezier spline generator, ambient canvas, `localStorage` persistence |
| `README.md` | Architecture notes, features, asset provenance, and links |
