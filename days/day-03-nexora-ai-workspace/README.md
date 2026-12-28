# Day 03 — NEXORA AI Workspace

A premium, interactive 3D landing page for **NEXORA**, a fictional
next-generation AI workspace — built as Day 3 of the
[100 Days of Daily UI](https://github.com/omkar-jadhav-tech/100-days-of-daily-ui)
challenge.

> **Figma first:** the design was created and reviewed in Figma before any
> code was written — desktop (1440) and mobile (390) layouts, colour/space
> variables, type scale, and motion references.
> **[View the Figma design](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-221)**

![Desktop — hero](screenshots/desktop.png)

| Mobile | Product showcase |
| --- | --- |
| ![Mobile hero](screenshots/mobile.png) | ![Dashboard showcase](screenshots/showcase.png) |

| Live demo | Figma design | Source |
| --- | --- | --- |
| [omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-03-nexora-ai-workspace](https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-03-nexora-ai-workspace/) | [figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-221](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-221) | [`days/day-03-nexora-ai-workspace/`](https://github.com/omkar-jadhav-tech/100-days-of-daily-ui/tree/main/days/day-03-nexora-ai-workspace) |

## Features

- **Premium dark hero** — Sora display type with a word-split reveal, gradient
  headline line, glass eyebrow pill, magnetic CTAs and a micro-trust row
- **Real-time 3D centrepiece (Three.js)** — vertex-coloured torus knot,
  wireframe icosahedron shell, three orbital rings and a soft particle field;
  reacts to pointer parallax and scroll progress. The canvas lives in a
  dedicated hero visual box (right column on desktop, below the CTAs on
  mobile) and the camera distance is fitted to that box on resize, so the
  complete object is always fully visible in the initial viewport
- **Pinned product showcase** — a realistic dashboard mockup (sidebar, AI
  prompt bar, animated KPI counters, velocity chart, agent task list, floating
  glass chips) that tilts flat via GSAP ScrollTrigger on desktop
- **Six interactive feature cards** with Lucide icons, staggered entrances and
  hover lift/glow
- **Three-step workflow** with a scroll-drawn gradient connector
- **Final CTA panel + full footer** with social links
- **Lenis smooth scrolling** synced to ScrollTrigger; animated nav with
  active-section indicators and a mobile menu
- **Accessible & resilient** — skip link, ARIA labels/live regions where
  relevant, visible focus rings, `prefers-reduced-motion` support (static 3D
  frame, no smooth scroll, instant reveals), and a CSS gradient fallback when
  WebGL is unavailable. No horizontal overflow at any viewport.

## Tech stack

Vanilla **HTML5 + CSS3 + JavaScript (ES modules)** only — no framework, no
build step. The folder is served as static files (GitHub Pages ready).

| Layer | Choice |
| --- | --- |
| Markup / styles / logic | HTML5 · CSS3 (custom properties) · Vanilla JS modules |
| 3D | [Three.js](https://threejs.org) r160 (CDN, import map) |
| Animation | [GSAP](https://gsap.com) 3.12.5 + ScrollTrigger |
| Smooth scroll | [Lenis](https://github.com/studio-freight/lenis) 1.0.42 |
| Icons | [Lucide](https://lucide.dev) 0.469.0 (UMD) |
| Fonts | Sora (display) · Inter (body/UI) · Space Grotesk (labels) via Google Fonts |

Typography reveals use a small local word-splitter (same effect class as
SplitType) so the page has one less hot-path dependency; SplitType-style
character animation was intentionally avoided on the body copy for readability.

### 3D performance notes

- ≤6 draw calls, <20k triangles, no textures/shadows/post-processing
- Desktop: 900 particles, DPR capped at 2 · Mobile: 280 particles, DPR 1.5,
  fewer knot segments, outer ring hidden, group scaled down
- RAF pauses when the hero is off-screen or the tab is hidden; geometry and
  renderer are disposed on `pagehide`
- `prefers-reduced-motion` renders a single static frame

## Run it locally

No install or build step:

```bash
# from this folder
python -m http.server 8000
# open http://localhost:8000/
```

## Project structure

```text
day-03-nexora-ai-workspace/
├── index.html            <- page (nav, hero, showcase, features, workflow, CTA, footer)
├── styles/
│   └── main.css          <- design tokens (mirror the Figma variables) + responsive rules
├── scripts/
│   ├── main.js           <- Lenis/GSAP orchestration, nav, magnetic CTAs, counters
│   └── hero3d.js         <- Three.js hero scene (lazy-init, WebGL fallback)
├── assets/
│   └── favicon.svg
├── screenshots/          <- real captures of the running site (desktop/mobile/showcase/features)
└── images/               <- Figma reference exports (desktop + mobile frames)
```

## Figma design

[Day 03 — NEXORA AI Workspace](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-221)
— frames: *00 Foundations / Tokens*, *01 Desktop / Landing 1440*,
*02 Mobile / Landing 390*. The page implements this design 1:1 in tokens
(colours, radii, type scale, spacing).

> Sharing note: the Figma MCP used to build the file cannot change sharing
> settings. Set the file to **“Anyone with the link can view”** in Figma's
> Share dialog for public access without edit rights — the link above is the
> canonical file URL either way.

## Screenshots

Real captures of the running site, taken locally at 1440×900 and 390×844:
`screenshots/desktop.png` (hero, also used as `preview.png`), `mobile.png`,
`showcase.png`, `features.png`. Figma exports live in `images/`.

## Disclaimer

NEXORA is a fictional product concept created for the 100 Days of Daily UI
design challenge. This independent design project is not affiliated with,
endorsed by, or intended to represent any real company or product using a
similar name. (The same note appears in the site footer.)

## Daily UI Challenge

Day 3 of 100 — NEXORA AI Workspace, a fictional product concept.
