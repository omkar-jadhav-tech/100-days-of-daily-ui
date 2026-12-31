# Day 56: Breadcrumbs — Aura Store

Smart adaptive breadcrumb explorer for a minimalist tech store: `Store › Audio › Headphones › Studio Pro` with sibling branches (Audio / Wearables / Desk) and child models, using staged local product photos. Desktop (`>= 768px`): full single-row breadcrumb trail with Lucide chevrons and clickable inline sibling dropdowns on intermediate and leaf levels. Mobile (`320×568` / `390×844`): smart auto-collapse folds middle levels into a single-row `…` pill that opens a frosted popover listing collapsed ancestors. Live preview stage below updates on path change with real local photo, concise specs, tabular price, and clickable child items to drill down. `localStorage` persisted (`dailyui_day56_breadcrumbs_v1`).

## Approach
- **Apple Light studio**: `#F5F5F7` canvas, `#FFFFFF` frosted breadcrumb bar, ink `#1D1D1F` current / `#6E6E73` parents, `#0071E3` active dropdown.
- **Single-line brand header**: `white-space: nowrap`, `AURA STORE`, `<= 56px` mobile.
- **Breadcrumbs**: Lucide `›` chevron inline SVG (`24`, `stroke-width="1.8"`), crumb buttons `min-height: 44px`, `gap >= 8px`, `aria-label`/`aria-haspopup`/`aria-expanded`, breadcrumb nav `aria-label`.
- **Desktop sibling dropdowns**: frosted popovers below each segment, close-others-on-open, Esc/click-outside close; inline sibling switching (e.g. Audio → Wearables).
- **Mobile collapse**: single-row `Store › … › Studio Pro`, `…` pill opens ancestor popover; long names truncate with `min-width: 0` ellipsis, never wrap.
- **Preview stage**: spring fade on path change; real local photo per category; specs + `tabular-nums` price; child drill-down buttons; "Back to Store" shortcut.

## Features
- Desktop full trail `Store › Audio › Headphones › Studio Pro`
- Inline sibling dropdowns on intermediate & leaf levels
- Mobile `…` collapse popover with ancestor navigation
- Live preview stage with photo, specs, tabular price, drill-down
- Persisted path in `dailyui_day56_breadcrumbs_v1`

## Assets
- **Real local photography** in `./images/`: `product-audio.jpg`, `product-watch.jpg`, `product-desk.jpg`.

## Technical Validation
- **Storage key**: `dailyui_day56_breadcrumbs_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained (inline Lucide SVGs, data-URI favicon).

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=128-280)
- **Live Demo**: `days/day-56-breadcrumbs/` (GitHub Pages)
