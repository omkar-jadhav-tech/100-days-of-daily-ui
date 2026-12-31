# Day 50: Job Listing — Solis Labs Careers

An editorial Linear/Stripe-inspired careers page for Solis Labs: mission hero with real studio photography, a 4-card culture bento (Goa workcation, zero-meeting Fridays, ₹1.5L budget, async-first craft), one clean department pill row (no search clutter), 6 open roles with transparent ₹ CTC ranges, and a frosted role-detail + Quick Apply sheet persisted per role.

## Approach
- **Apple Light editorial**: `#F5F5F7`/`#FFFFFF`, ink `#1D1D1F`, secondary `#6E6E73`, Apple Blue `#0071E3` CTAs, emerald `#1F7A4C` "Hiring"/"Remote Friendly" pills. Single-line brand header ("Solis Labs · Careers", nowrap), no dark toggle, no eyebrow.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN. Inline Lucide SVGs (24×24, stroke-width 1.8), data-URI favicon, safe DOM APIs only (form values never via `innerHTML`), defensive `localStorage`, `tabular-nums` on CTC/counts.
- **Mobile-first**: hero stacks cleanly at 320/390px; department pills in one scrollable nowrap row (`flex: 0 0 auto`, ≥44px, gap 8px); role rows use `minmax(0,1fr)` so nothing clips; `[hidden]` guard + global focus-visible.

## Features
- **Hero**: "Build tools that respect people's attention." + live "6 open roles · Mumbai & Remote India" pill + full-bleed rounded studio photo.
- **Culture bento**: Annual Goa & Himachal Workcation, Zero-Meeting Fridays, ₹1.5L Desk & Learning Budget, 40% Faster Shipping 0% Burnout.
- **Open positions**: one pill row (All / Design / Engineering / Product), 6 roles with department pill, location, and tabular ₹ CTC (e.g. ₹18L – ₹28L).
- **Role sheet**: overview, 3 responsibilities, benefits, Save Role toggle, and a validated Quick Apply form (Name, Email, Portfolio/GitHub URL) → emerald "Application Received", persisted per role.

## Assets
- **Real local team photography** in `./images/` (`team-collaborating.jpg`, `team-workshop.jpg`).

## Technical Validation
- **Storage key**: `dailyui_day50_careers_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained.

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=100-185)
- **Live Demo**: `days/day-50-job-listing/` (GitHub Pages)
