# CALCULATE X — Precision Reimagined

**Day 04 · Calculation** of the [100 Days of Daily UI](https://github.com/omkar-jadhav-tech/100-days-of-daily-ui) challenge.

A premium, Apple-inspired 3D calculator with **Standard**, **Scientific** and **Engineering** modes — designed in Figma first, then built as a static site with HTML, CSS and Vanilla JavaScript. No frameworks, no build step.

- **Live demo:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-04-calculate-x/
- **Figma design:** https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-171
  *(File owner: set **Share → Anyone with the link → Can view** so the link opens publicly.)*
- **Master portfolio:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/

![CALCULATE X desktop](screenshots/preview.png)

## Features

### Standard
Addition, subtraction, multiplication, division, percentage, decimals, smart parentheses, ± toggle, AC, backspace, equals — plus **memory (MC / MR / M+ / M−)** with an on-screen indicator and persistent calculation history.

### Scientific
sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, log₁₀, ln, √, ∛, x², x³, xʸ, 10ˣ, eˣ, factorial, |x|, reciprocal, modulo, constants π, e, φ, EE exponent notation, and a **DEG/RAD toggle** with correct angle conversion (including inverse trig). Expression preview updates live; open parentheses are auto-closed on equals.

### Engineering
- Complex numbers with `i` (evaluated through Math.js) plus a complex helper: magnitude, argument and conjugate for a + bi.
- Permutations **nPr** and combinations **nCr**.
- **Base conversion** — decimal → binary / octal / hexadecimal (10 → `1010` / `12` / `A`).
- **Engineering notation** (ENG key) and **SI prefixes** k, M, G, m, μ (×10³ … ×10⁻⁶).
- **Unit conversion** — Length, Mass, Time, Temperature, Speed, Area, Volume, with swap and "use display value".

### Experience
- Minimal monochrome palette (refined after design review): crisp white light theme (`#F6F6F7` background, white surfaces, charcoal `#23252B` accent) and near-black dark theme (`#0D0E10`, charcoal surfaces, inverted white primary) — no neon, no glow. The only accent is inverted monochrome on operators, equals and the selected mode. Both themes persist in `localStorage`; system preference is honoured on first visit.
- Tactile keys: soft neutral elevation on hover, physical press on active, restrained shadows throughout; subtle pointer tilt on the shell (fine pointers only); GSAP entrance and mode-transition staggers.
- Full keyboard support: digits, `+ - * / % ^ ( )`, `Enter`/`=` equals, `Esc` clear, `Backspace`.
- History: static side panel on desktop, slide-in drawer with backdrop on mobile/tablet; tap any result to reuse it. Copy-result button, `prefers-reduced-motion` respected throughout.
- Mobile-first responsive layouts at 320px → 1920px+, no horizontal overflow (verified at 320, 375, 390, 430, 768, 1024, 1366, 1440, 1920).

## Maths & security
Expressions are evaluated by a tokeniser + shunting-yard parser in `scripts/calculator.js` — **never** `eval()` or `new Function()`. Complex expressions are delegated to **Math.js** (pinned CDN build) when loaded. Division by zero, domain errors (√ of negative, log of 0, factorial of negatives), mismatched parentheses and trailing operators produce friendly inline errors, never a crash. Floating-point noise is cleaned for display (0.1 + 0.2 shows 0.3).

Repeatable test suite (no dependencies):

```bash
node tests/calculator.test.js   # 47 cases: standard, scientific DEG/RAD, engineering, error handling, precedence/formatting regressions
```

## Tech stack
HTML5 · CSS3 (custom properties, Grid/Flexbox, `clamp()`) · Vanilla JavaScript (ES2020) · Math.js 11.11 · GSAP 3.12 · Lucide Icons — all via pinned CDNs. No React, no Node build step, no bundler: open `index.html` through any static server.

## Run locally

```bash
python -m http.server 8000 --directory days/day-04-calculate-x
# open http://localhost:8000/
```

## Screens — `screenshots/`
`desktop.png` · `mobile.png` · `tablet.png` · `scientific-mode.png` · `engineering-mode.png` · `light-mode.png` · `preview.png` (dashboard image). Figma frame exports (minimal redesign): `images/figma-mobile.png` (dark), `images/figma-mobile-light.png` (light).

## Structure
```
index.html
styles/  themes.css (tokens) · style.css · responsive.css · animations.css
scripts/ calculator.js (safe evaluator) · scientific.js · engineering.js
         history.js · theme.js · ui.js (controller) · app.js (bootstrap/motion)
tests/   calculator.test.js
screenshots/ · images/
```

## Known limitations
- Complex-number evaluation (Engineering `i` expressions) requires the Math.js CDN; if it fails to load, an inline error explains this — all real-number maths uses the built-in evaluator and works offline.
- The comma key is reserved for two-argument functions (`nPr(5,2)`); thousands separators are display-only.
- Three.js was intentionally not used: the design's depth is achieved with CSS 3D shadows and GSAP, keeping mobile performance excellent and avoiding a WebGL dependency for a calculator.
