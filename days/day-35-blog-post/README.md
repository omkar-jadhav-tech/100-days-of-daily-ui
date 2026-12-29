# Day 35 — Blog Post

**Title:** Designing With Spring Physics: Why Natural Motion Feels Instant
**Category:** Design Systems & Motion
**Author:** Aarav Kulkarni · Principal Motion Designer
**Date:** 29 Dec 2026

- **Live Demo:** https://100-days-ui-ux-challenge.vercel.app/days/day-35-blog-post/
- **Figma:** https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=66-114

## Approach

A single light-theme editorial article in the Apple Newsroom / Stripe Press register:
white and `#F5F5F7` surfaces, `#0071E3` blue, `#1D1D1F` ink, `#6E6E73` secondary text,
system font stacks with `tabular-nums`. No theme toggle, no eyebrow label.

- **Compact sticky header (52px ≤ 56px)** with a razor-thin 3px reading-progress bar
  pinned to its bottom edge. Text-size (A−/A+, 48px targets), Bookmark, and Share live
  here as 44px+ controls; Like/Clap, Bookmark, Share, and comment count repeat in an
  in-flow footer action bar. Nothing is fixed over the text on mobile.
- **Desktop ≥1024px:** two-column grid — a narrow sticky table-of-contents rail beside a
  centred 68ch prose column. **Mobile <1024px:** the TOC collapses to an in-flow
  “On this page ▾” disclosure button that expands the section list in normal flow.
  The active section is highlighted via `IntersectionObserver` in both.
- **Real prose, real demo:** six structured sections (~1,290 words; the “6 min read”
  label is computed at runtime from the prose word count), a pull quote, and a
  syntax-styled spring-token code snippet. The Spring Curve Demo integrates the actual
  spring ODE (stiffness/damping sliders, 44px touch-friendly ranges) to redraw the
  response curve, animate a ball along a track, and report overshoot/settle time.
- **Entrance reveal** on the hero image (opacity/translate, disabled under
  `prefers-reduced-motion`), which is respected throughout.

## Assets & provenance

All assets are local — zero runtime CDN requests. The favicon is an inline SVG data URI.

- **Hero photo:** `images/hero-editorial.jpg` (1600×1067, 269,734 bytes) — top-down
  minimalist workspace (laptop, notebook, pens, coffee) downloaded with
  `curl -L --fail` from Unsplash:
  `https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?q=80&w=1600&auto=format&fit=crop`
  Visually verified: clean, crisp, non-watermarked editorial desk flatlay.
- **Author avatar:** `images/avatar.jpg` (400×400, 24,438 bytes) — square portrait crop
  downloaded with `curl -L --fail` from Unsplash:
  `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&h=400&auto=format&fit=crop&crop=faces`
  Visually verified: clean head-and-shoulders portrait, no watermark.
- **Icons:** authentic Lucide SVGs downloaded at build time from
  `https://unpkg.com/lucide-static/icons/<name>.svg` (bookmark, share-2, thumbs-up,
  message-circle, chevron-down, minus, plus, clock, check, send, arrow-up) and **inlined** in the
  HTML/JS with explicit width/height at `stroke-width: 1.8`. No hand-drawn character SVG.

## Features

- Text-size controls (A−/A+, 15–20px), Bookmark, Share (Web Share API with clipboard
  fallback), Like/Clap with a tabular counter — all synced between header and footer.
- Reading progress bar + `IntersectionObserver` TOC highlighting (sticky rail on
  desktop, in-flow disclosure on mobile).
- Interactive Spring Curve Demo with live physics simulation, SVG curve, and readouts.
- Comments: three seeded cards (initials avatars, names, relative times such as
  “2h ago”, per-comment Like toggles), plus an Add a Comment form (Name + Comment)
  with inline validation that prepends new comments with a fade-in.
- `prefers-reduced-motion` respected (no smooth scroll, no entrance animation, static
  demo ball). Layout is fluid with no horizontal overflow at 320px / 390px / 1440px.

## Persistence (localStorage)

- `day35:textSize` — article text size in px (15–20, default 17)
- `day35:bookmark` — `"true"` / `"false"`
- `day35:clap` — JSON `{"liked": boolean, "count": number}` (base count 128)
- `day35:comments` — JSON array of `{id, name, tone, ts, likes, liked, text}` (seeded on first load)

All state is restored on load. Verified with `node --check script.js`.

## Files

| File | Purpose |
|---|---|
| `index.html` | Semantic article page, inlined Lucide icons, data-URI favicon |
| `styles.css` | Apple Newsroom editorial styling, responsive TOC, demo, comments |
| `script.js` | Read time, actions, progress, TOC observer, spring simulation, comments |
| `images/hero-editorial.jpg` | Hero workspace photo (Unsplash, see above) |
| `images/avatar.jpg` | Author portrait (Unsplash, see above) |
