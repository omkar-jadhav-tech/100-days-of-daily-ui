# Day 39 — Testimonials

A High-Trust Apple Light Editorial testimonials experience built with semantic HTML, modern CSS, and defensive vanilla JavaScript with zero external CDN dependencies.

## Features

- **Aggregate Trust Header**: Displays the `4.9 ★` rating across `2,400+ teams worldwide`, recommendation rate, live verified review count, and a primary **Write a Review** action.
- **Hero Spotlight**: Showcases featured customer stories with editorial typography, measurable outcome chips, verified badges, real portraits, and `Prev` / `Next` navigation controls.
- **Role Filter Tabs**: Segmented pill filter (`All`, `Designers`, `Engineers`, `Founders`) with live category counts and accessible `aria-selected` states.
- **Verified Reviews Grid**: Responsive 3-column grid featuring 6 verified customer portraits, inline Lucide star ratings, relative dates, and persistent **Helpful** upvote toggles backed by `localStorage`.
- **Live Review Submission Modal**: Frosted glass modal (`Write a Review`) with Name, Company, Role, interactive 1–5 Star rating selector, Headline, and Review Text. Submitted reviews prepend immediately to the grid and persist in `localStorage`.

## Files

- `index.html` — Semantic page structure, inline Lucide SVG icons, and modal markup
- `styles.css` — Porcelain `#F5F5F7` canvas, frosted glass surfaces, responsive grid, and motion preferences
- `script.js` — State management, safe DOM rendering (`textContent`), `localStorage` persistence, and keyboard-accessible modal/filter controls
- `images/` — 6 verified local customer portraits (`portrait-1.jpg` through `portrait-6.jpg`)

## Verification

```bash
node --check script.js
```

## Links

- **Live Demo:** [https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-39-testimonials/](https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-39-testimonials/)
- **Figma Design:** [https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-9](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-9)
