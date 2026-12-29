# Day 40: Recipe — Herb-Roasted Paneer & Basil Pesto Grain Bowl

An editorial, Apple-light botanical recipe experience for **Herb-Roasted Paneer & Basil Pesto Grain Bowl (Vegetarian)** featuring live servings scaling, persistent ingredient checklists, and synchronized step-by-step inline cooking timers.

## Approach
- **Botanical Green / Sage Apple Light Aesthetic**: Built on a porcelain-sage canvas (`#F4F7F3`) with frosted white glass cards (`backdrop-filter: blur(22px) saturate(165%)`), deep forest-charcoal ink (`#16241D`), primary botanical emerald accents (`#166E4C`), and warm herb-gold highlights (`#B38024`). Pure light-mode design with no theme toggle.
- **Editorial Asymmetric Hero**: Pairs a studio-lit grain bowl photograph with recipe timing metadata, an integrated 1–8 servings stepper, and dynamically scaled nutrition tiles.
- **Zero-Dependency Vanilla Architecture**: Pure HTML5, modern CSS, and defensive Vanilla JavaScript (`script.js`) with zero external CDNs or runtime libraries.
- **Timestamp-Synced Persistence**: Uses `localStorage` (`dailyui_day40_recipe`) to preserve servings, checked ingredients, completed steps, and running/paused/finished timer states across page reloads.

## Features
- **Servings Scaler (1–8 Bowls)**: Tactile `-` / `+` stepper and quick preset chips (`1`, `2`, `4`, `6`, `8`) that scale all 16 ingredient quantities (with smart culinary fractions/rounding) and total batch macros using `tabular-nums`.
- **Persistent Ingredients Checklist**: Grouped into *Herb-Roasted Paneer*, *Ancient Grain & Greens Base*, and *Sweet Basil Pesto Drizzle*, with live completion progress bar, `Check All`, and `Clear Checked` actions.
- **Step-by-Step Cooking Guide**: 5 structured vegetarian culinary steps with step completion tracking and a "Bowl Ready to Serve" completion banner.
- **Inline Interactive Cooking Timers**: 4 step-specific countdown timers (*Grain Simmer 22:00*, *Oven Roast 14:00*, *Pesto Emulsion 03:00*, *Skillet Sear 04:00*) featuring animated SVG circular progress rings, `Start` / `Pause` / `Resume` / `Reset` controls, topbar active-timer summary pill, and a subtle Web Audio API completion chime.
- **Accessibility**: `tabular-nums` alignment, semantic landmarks, `aria-live` status updates, keyboard focus rings, and `prefers-reduced-motion` support.

## Assets
- **Hero Photography**: `./images/recipe-hero.jpg` (1600×2400 high-resolution studio food photograph sourced from Unsplash — clean, non-watermarked ceramic grain bowl with roasted cubes, greens, tomatoes, white beans, herb pesto drizzle, and fresh basil).
- **Icons & Favicon**: Inline SVG icons and inline SVG data-URI favicon for zero external requests.
- **Typography**: Native system Apple/UI font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", ...`).

## Technical Validation
- **Storage Key**: `dailyui_day40_recipe`
- **JS Syntax Check**: `node --check script.js`
- **Zero Runtime CDNs**: Verified 100% self-contained.

## Links
- **Live Demo**: [https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-40-recipe/](https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-40-recipe/)
- **Figma Design**: [https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-12](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-12)
