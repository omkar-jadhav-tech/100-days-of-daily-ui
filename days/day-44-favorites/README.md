# Day 44: Favorites

A personal library of beloved books, podcasts and films in a single light theme — Apple Books warmth meets Letterboxd-style media cards. Twelve seeded favorites across three media types, with a recently-favorited spotlight carousel, live filters, personal star ratings, collections you can extend, and an Undo toast when you unfavorite something. Everything persists locally.

## Approach
- **Apple Books / Letterboxd Light Aesthetic**: Warm grey canvas (`#F5F5F7`) with white cards, ink `#1D1D1F`, secondary `#6E6E73`, Apple Blue `#0071E3`, heart rose `#FF2D55`, and star amber `#F59E0B`. Type badges carry their own quiet accent (Book blue, Podcast violet, Film amber). Single light theme only — no dark toggle, no Day eyebrow.
- **Zero-Dependency Vanilla Architecture**: Pure HTML5, modern CSS, and defensive Vanilla JavaScript (`script.js`) with zero external CDNs or runtime libraries. Icons are inline Lucide-style SVGs (`24×24`, `stroke-width: 1.8`, explicit `width`/`height`), built through DOM APIs only — never `innerHTML`, so user-entered collection names render as inert text.
- **Defensive Persistence**: Favorites flags, personal ratings, collections (seeded plus user-created) with item assignments, and the grid/list view mode persist in `localStorage` under `dailyui_day44_favorites_v1`, sanitized on load (rating clamped to 0–5, unknown ids dropped, duplicate collections rejected). Search, tab, collection filter and sort are session-only.

## Features
- **Header**: "Favorites" title with a live favorite count, a search field filtering by title or creator, and a persisted Grid/List view toggle.
- **Recently Favorited Spotlight**: Horizontal scroll-snap carousel of favorites ordered by when they were saved. Prev/Next 44px arrows (≥640px), per-item dots with 44px targets at every width, and dot buttons that jump straight to a card.
- **Media Tabs**: Segmented All / Books / Podcasts / Films with live tabular counts. Counts reflect currently favorited items, so unfavoriting decrements them immediately.
- **Collection Pills + New Collection**: All Collections, Weekend Watch, Design Craft and Deep Focus, plus a dashed "+ New Collection" button opening a validated modal (empty and duplicate names rejected). New pills are persisted and items are assigned from the detail sheet.
- **Sort & Search**: Recently Added (save order), Highest Rated (your stars), and A–Z. Search, type tab, collection pill and sort combine logically.
- **Media Cards**: Real cover photography (`object-fit: cover`), type badge, a frosted heart button (rose-filled with a spring pop when you unfavorite), title, creator, year · duration/pages, an interactive 1–5 star rating (hover/focus preview, click again to clear to unrated), and a collection chip. List view reflows the same cards into horizontal rows.
- **Unfavorite + Undo**: Tapping a heart animates the card out, removes it from the grid, carousel and counts, and shows a floating "Removed from Favorites · Undo" toast for 5 seconds that restores the item in its original position.
- **Quick-Peek Detail Sheet**: Frosted modal with a large cover, synopsis, creator/director/host, year and duration/pages or runtime, the same interactive star rating, collection assignment toggles, and a favorite button that unfavorites (closing the sheet and offering Undo). Closes on Esc or backdrop click, with focus trapped and restored.
- **Empty States**: Distinct messages for no favorites at all, an empty collection ("open any favorite and add it"), and filters that match nothing — each with a Clear filters action.
- **Accessibility & Motion**: 44px touch targets throughout, `tabular-nums` counts and metadata, `overflow-x: hidden`, visible focus rings, radiogroup semantics for star ratings, `aria-live` toast/results, and full `prefers-reduced-motion` support (animations collapse, carousel scrolls instantly).

## Seed Library
12 items, all favorited by default, in recently-added order:

| # | Title | Type | Creator | Year · Length | Rating | Collections | Image |
|---|-------|------|---------|---------------|--------|-------------|-------|
| 1 | The Design of Everyday Things | Book | Don Norman | 2013 · 368 pages | 5 | Design Craft, Deep Focus | `book-library.jpg` |
| 2 | Thinking in Systems | Book | Donella H. Meadows | 2008 · 240 pages | 4 | Deep Focus | `book-open.jpg` |
| 3 | Steal Like an Artist | Book | Austin Kleon | 2012 · 160 pages | 4 | Design Craft | `book-desk.jpg` |
| 4 | The Creative Act | Book | Rick Rubin | 2023 · 432 pages | 5 | Deep Focus, Design Craft | `workspace-books.jpg` |
| 5 | Design Matters | Podcast | Debbie Millman (host) | 2024 · 62 min | 5 | Design Craft, Weekend Watch | `podcast-mic.jpg` |
| 6 | 99% Invisible | Podcast | Roman Mars (host) | 2019 · 31 min | 4 | Design Craft | `radio-mic.jpg` |
| 7 | Huberman Lab — Focus | Podcast | Andrew Huberman (host) | 2023 · 2h 12m | 4 | Deep Focus | `headphones.jpg` |
| 8 | Song Exploder | Podcast | Hrishikesh Hirway (host) | 2022 · 24 min | 5 | Weekend Watch | `vinyl.jpg` |
| 9 | Past Lives | Film | Celine Song (director) | 2023 · 1h 46m | 5 | Weekend Watch | `cinema.jpg` |
| 10 | The Grand Budapest Hotel | Film | Wes Anderson (director) | 2014 · 1h 39m | 4 | Weekend Watch, Design Craft | `film-camera.jpg` |
| 11 | Blade Runner 2049 | Film | Denis Villeneuve (director) | 2017 · 2h 44m | 5 | Deep Focus, Weekend Watch | `city-night-film.jpg` |
| 12 | Everything Everywhere All at Once | Film | Daniel Kwan & Daniel Scheinert (directors) | 2022 · 2h 19m | 4 | Weekend Watch | `city-night-film.jpg` (reused crop) |

Note: 11 staged photographs cover 12 items, so the fourth film reuses `city-night-film.jpg` with a shifted `object-position` crop.

Collections: **Weekend Watch** (5 items), **Design Craft** (6 items), **Deep Focus** (4 items) — items may belong to several collections, assigned from the detail sheet.

## Assets
- **Photography**: Real staged photos in `images/` (`./images/...`, `object-fit: cover`) — books → `book-library`, `book-open`, `book-desk`, `workspace-books`; podcasts → `podcast-mic`, `radio-mic`, `headphones`, `vinyl`; films → `cinema`, `film-camera`, `city-night-film`.
- **Icons & Favicon**: Inline SVG icons and an inline SVG data-URI heart favicon for zero external requests.
- **Typography**: Native system Apple/UI font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", ...`).

## Technical Validation
- **Storage Key**: `dailyui_day44_favorites_v1`
- **JS Syntax Check**: `node --check script.js`
- **Zero Runtime CDNs**: Verified 100% self-contained.

## Links
- **Live Demo**: TBD
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=83-545)
