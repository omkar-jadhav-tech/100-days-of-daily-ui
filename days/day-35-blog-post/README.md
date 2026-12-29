# Day 35 — Blog Post

"Designing With Spring Physics: Why Natural Motion Feels Instant" — an Apple Light Editorial–style blog post built with pure vanilla HTML5/CSS3/JS (zero CDNs, zero frameworks).

## Live Demo (projected slug)

https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-35-blog-post/

## Design approach

- **Single theme, light only**: Apple Light Editorial palette — canvas `#F5F5F7`, white reading surface, ink `#1D1D1F`, meta `#6E6E73`, Apple Blue `#0071E3`, Green `#34C759`. No dark mode toggle, no eyebrow.
- **Frosted UI**: sticky top reading bar `rgba(255,255,255,0.82)` with `blur(24px) saturate(180%)`; sticky reader comfort controls.
- **Mobile-first**: `box-sizing: border-box`, `html,body` at `width/max-width 100%`, `overflow-x hidden`, `margin 0`. Desktop two-column (article + sticky TOC rail); mobile stacked with a collapsible TOC drawer pill.
- **Inline SVGs**: SF-style icons with `1.85px` strokes and explicit `width/height`; inline SVG data-URI favicon; inline animated hero character SVG (Designer & Motion Studio) with orbiting UI cards, blinking eyes (`scaleY`), stylus motion, and pulsing bezier handles.
- **Motion**: `transform`/`opacity` animations only; `prefers-reduced-motion` respected everywhere.
- **Accessibility**: 44px touch targets, skip link, `tabular-nums` on read time / percent / counts, ARIA labels, `novalidate` form with inline validation.

## Features

- Frozen sticky top reading bar: category pill, title, scroll-synced progress bar (0–100%).
- Animated inline hero SVG: floating orbiting UI cards, blinking eyes, subtle stylus/hand motion, pulsing bezier curve handles.
- Structured article body: headings, paragraphs, pull quote, design token code snippet.
- Interactive Spring Curve Demo: drag the handle; stiffness/damping/mass solved frame by frame (no keyframes).
- Sticky Table of Contents (desktop) highlighting the visible section via `IntersectionObserver`/scroll matching; collapsible drawer pill on mobile.
- Reader comfort: A−/A+ text size (`localStorage`), Bookmark toggle (`localStorage`), Share Link copy toast, Clap/Like button with spring scale, floating `+1` particle, and tabular-nums counter (`localStorage`).
- Comments: 3 pre-seeded designer comments, per-comment Like toggle, Add a Comment form (Name + Comment, validation) that prepends new comments live with fade-in and persists to `localStorage`.

## Design tokens

| Token | Value | Usage |
|---|---|---|
| `--canvas` | `#F5F5F7` | Page background |
| `--surface` | `#FFFFFF` | Reading surface / cards |
| `--frost` | `rgba(255,255,255,0.82)` | Sticky bars (with blur) |
| `--blue` | `#0071E3` | Apple Blue — links, accents, brand |
| `--blue-hover` | `#005BB5` | Hover states |
| `--green` | `#34C759` | Green — likes, positive actions |
| `--ink` | `#1D1D1F` | Primary text |
| `--meta` | `#6E6E73` | Secondary / caption text |
| `--border` | `#D1D2D6` | Hairlines |
| `--radius` | `14px` | Corner radius |
| `--stroke` | `1.85px` | SVG stroke width |
| `--target` | `44px` | Minimum touch target |

Motion tokens exposed in the code snippet:

```css
.motion-spring-snappy {
  --motion-stiffness: 170;
  --motion-damping: 14;
  --motion-mass: 1;
}
.motion-spring-gentle {
  --motion-stiffness: 90;
  --motion-damping: 22;
  --motion-mass: 1.2;
}
```

## Persistence keys (`localStorage`)

| Key | Stores |
|---|---|
| `day35:textSize` | Reader text-size scale step |
| `day35:bookmark` | Bookmark state (`true`/`false`) |
| `day35:clapCount` | Clap / Like counter |
| `day35:clapLiked` | Clap liked state (`true`/`false`) |
| `day35:comments` | Comments array (seeded + user-submitted) |

## Figma

Master root: https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=66-114  
(node link to be updated later)

## Files

- `index.html` — HTML5 structure, inline hero SVG, inline SVG data-URI favicon
- `styles.css` — Apple Light Editorial theme, mobile-first layout, motion
- `script.js` — scroll progress, TOC, reader controls, comments, spring demo (`node --check` clean)
- `images/avatar.svg` — author avatar used via `<img width height>`