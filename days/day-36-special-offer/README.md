# Day 36 — Special Offer

Limited-Edition Year-End Studio Audio Drop: **AirStudio Pro Spatial Headphones — Solstice Edition.**

A pure vanilla HTML/CSS/JS single-page offer card with a frosted-glass Apple Light theme, animated mascot, live countdown, bundle selector, promo code copy, and a claim/checkout sheet persisted to localStorage.

## Project files

| File | Purpose |
|------|---------|
| `index.html` | Semantic HTML5 page structure |
| `styles.css` | Mobile-first Apple Light theme, animations, responsive layout |
| `script.js` | Countdown timer, bundle switching, promo copy, claim sheet, localStorage |
| `images/headphones-gift.svg` | Local SVG mascot/headphones used via `<img width height>` |
| `README.md` | This file |

## Design approach

- **Theme:** Single Apple Light theme (no dark mode toggle, no eyebrow).
- **Canvas:** `#F5F5F7` background with warm-amber + Apple Blue (`#0071E3`) ambient radial washes.
- **Hero card:** Frosted glass `rgba(255,255,255,0.86)` with `blur(28px) saturate(180%)` backdrop filter.
- **Type:** Ink `#1D1D1F`; prices/countdown/counts use `font-variant-numeric: tabular-nums`.
- **Icons:** SF-style inline SVGs with `1.85px` strokes and explicit `width`/`height`.
- **Favicon:** Inline SVG data-URI.
- **Motion:** `transform`/`opacity` animations, `prefers-reduced-motion` respected; `44px` touch targets throughout.
- **Layout:** Mobile-first `box-sizing: border-box`; `html, body` at `width/max-width 100%`, `overflow-x: hidden`, `margin: 0`. Mobile single column; desktop centered hero card.

## Features

- Animated vector mascot + floating headphones/gift character SVG (levitation `translateY ±6px`, orbiting musical sparkles, blinking eyes, reactive shimmer on hover/bundle switch).
- Badge: `LIMITED DROP · 40% OFF`.
- Animated ticking countdown `HH:MM:SS` (tabular-nums) starting from `48:00:00`.
- Original `₹24,990` crossed out vs sale `₹14,994`; "You save `₹9,996`" green pill.
- Stock meter: "Only 14 units left at this price".
- Bundle selector — 3 sliding/selectable cards:
  - Solo Drop — 40% Off
  - Creator Duo Bundle — Buy 1 + Travel Case · Save 45%
  - Studio Pack — 2× Headphones · Save 50%
- Switching bundles smoothly updates live `₹` price, savings badge, and animated product badge.
- Promo ticket `SOLSTICE40` with Copy Code button (morphs to green `Copied!` + micro-sparkle).
- Claim 40% Off Offer button opens a frosted-glass Offer Claimed / Checkout Reserve Sheet with promo applied, itemized discount summary, and an animated Apple Green checkmark reservation confirmation.
- `localStorage` persistence of claimed state, promo code, selected bundle, and timer remaining.

## Design tokens

| Token | Value |
|-------|-------|
| Background canvas | `#F5F5F7` |
| Ink (text) | `#1D1D1F` |
| Apple Blue | `#0071E3` |
| Coral/Orange accent | `#FF6B35` / `#FF3B30` (40% OFF + timer accents only) |
| Apple Green (verified savings/checkmark) | `#34C759` |
| Frosted glass hero card | `rgba(255,255,255,0.86)` + `blur(28px) saturate(180%)` |
| SVG stroke width | `1.85px` |
| Touch target minimum | `44px` |
| Countdown start | `48:00:00` |
| Original price | `₹24,990` |
| Sale price | `₹14,994` |
| Savings | `₹9,996` |
| Stock | `14 units` |

## Pricing rules

| Bundle | Offer | Base math | Sale price | Savings |
|--------|-------|-----------|------------|---------|
| Solo Drop | 40% Off | ₹24,990 × 0.60 | ₹14,994 | ₹9,996 |
| Creator Duo Bundle | Buy 1 + Travel Case · Save 45% | ₹24,990 × 0.55 | ₹13,744 | ₹11,246 |
| Studio Pack | 2× Headphones · Save 50% | ₹24,990 × 2 × 0.50 | ₹24,990 | ₹24,990 |

## Persistence keys (`localStorage`)

| Key | Stored value |
|-----|--------------|
| `day36_offer_claimed` | `"true"` when offer claimed |
| `day36_promo_code` | `"SOLSTICE40"` |
| `day36_selected_bundle` | `"solo"`, `"duo"`, or `"studio"` |
| `day36_timer_remaining_ms` | Milliseconds remaining on countdown |

## Links

- Live Demo (projected slug): https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-36-special-offer/
- Figma master root link: https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=66-193
