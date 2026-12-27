# Day 25 — TV App (CouchTV)

Smart TV streaming app interface recreated as a responsive, keyboard- and D-pad-navigable web application with ambient hero backdrop, multi-show catalog switching, scene previews, search, category filtering, and persistent My List state.

## Features
- **TV-First Hero Stage:** Ambient blurred hero backdrop (`#000000` canvas with directional scrims), crisp 2:3 show poster, season/genre/match telemetry (`#FFD028` match highlight), and frosted-glass `Add to My List` action.
- **Interactive Catalog & New Releases Carousel:** Clicking any card in **New Releases** updates the hero poster, backdrop, metadata, synopsis, and scene previews live.
- **TV Remote / D-Pad Navigation:** Full `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` and `Enter` focus traversal with high-contrast TV focus rings, plus `Escape` dismissal for menus, search, and the player modal.
- **Browse & Live Search:** Filter by *All Releases*, *Drama & Suspense*, *Sci-Fi & Mystery*, or *My List*, or search titles and genres inline from the top bar.
- **Video Player Modal:** Interactive playback preview overlay for the main feature and individual episode scene clips, complete with play/pause and live progress timeline.
- **Defensive Persistence:** `My List` selections persist in `localStorage` with safe JSON parsing and storage guards.

## Design Tokens
- **Canvas:** `#000000`
- **Primary Text:** `#FFFFFF`
- **Secondary / Muted Text:** `rgba(255, 255, 255, 0.7)` / `rgba(255, 255, 255, 0.62)`
- **Match Accent:** `#FFD028`
- **Glass Surface:** `rgba(255, 255, 255, 0.14)` with `backdrop-filter: blur(14px)`

## Resources
- [Live Demo](https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-25-tv-app/)
- [Figma Design](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=32-3)
