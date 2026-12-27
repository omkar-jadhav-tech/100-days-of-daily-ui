# Day 27 — Dropdown

Apple Light frosted-glass dropdown system featuring a searchable multi-select category & team picker and a macOS-style workspace context menu.

## Features
- **Apple Light Frosted-Glass Aesthetic:** Porcelain `#F5F5F7` canvas with subtle `#007AFF` / `#5856D6` ambient radial tint, `backdrop-filter: blur(28px) saturate(180%)` translucent surfaces, crisp `1px` specular borders, and SF-Symbols-style inline SVG icons (`1.9px` rounded strokes).
- **Searchable Multi-Select Category Dropdown (`Assign Labels & Team`):**
  - Trigger bar with live removable chips (`×`), `tabular-nums` selected count badge, and animated rotating chevron.
  - Instant search filter with clear button and empty-search feedback.
  - Full keyboard navigation (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`) and animated checkmarks.
  - `"Select All"` and `"Clear"` footer actions, pre-populated with 2 default tags on first load.
- **macOS-Style Context / Action Menu (`Quick Actions`):**
  - Grouped actions with SF-style icons and right-aligned `tabular-nums` shortcut hints (`⌘D`, `⌘⇧S`, `⌘E`, `⌘⌫`).
  - Destructive Coral Red (`#FF3B30`) `Archive Project` action with live workspace badge & status pill confirmation.
- **Viewport Collision & Persistence:**
  - Auto-flips upward and clamps height/horizontal offset so menus never clip or overflow at `320×568`, `390×844`, or `1440×900`.
  - Click-outside & `Escape` dismissal, mutually exclusive popovers, and defensive `localStorage` persistence using safe DOM APIs.

## Design Tokens
- **Canvas:** `#F5F5F7` (with `#007AFF` / `#5856D6` radial ambient tint)
- **Primary Text:** `#1D1D1F`
- **Secondary Text:** `#6E6E73`
- **Accent Blue:** `#0071E3`
- **Destructive Red:** `#FF3B30`
- **Frosted Backdrop:** `blur(28px) saturate(180%)`

## Live Demo
https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-27-dropdown/

## Figma Design
https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=32-9
