# CHROMA — Color Picker & WCAG Studio

A Figma-grade color picker and design-system contrast studio built with pure vanilla HTML, CSS, and JavaScript (no CDNs).

- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=143-12)

## Features

- 2D saturation/brightness spectrum pad (pointer drag + keyboard arrows) with floating loupe handle
- Hue slider (0–360°) and opacity slider (10–100%), editable HEX input, copyable HEX / RGB / HSL pills
- Live UI design-system preview: primary button, tinted badge, outlined button, focus-ring input, progress card
- WCAG 2.1 contrast ratios vs White and Ink with AAA / AA / Fail status pills, computed in real time
- Auto harmony strip (Primary, Complementary, Analogous, Soft Tint) and up to 8 saved swatches
- Color and swatches persist in `localStorage`

## Run locally

```bash
python -m http.server 8730 --bind 127.0.0.1
# open http://127.0.0.1:8730/
```
