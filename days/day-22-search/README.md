# Day 22 — Search

An Apple Light frosted-glass macOS Spotlight search experience (`#F5F5F7` canvas, translucent command modal with `backdrop-filter: blur(28px) saturate(180%)`, `#0071E3` Apple Blue selection accents, and crisp `tabular-nums` metadata), built as a fully working vanilla HTML5 / CSS3 / JavaScript app with no build step. Designed in the *Daily UI 013–027* Figma collection.

![Day 22 — Search preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 22 Desktop frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=21-3)
- [Day 22 Mobile frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=21-4)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-22-search/
- **Repository path:** `days/day-22-search/`

## Features

- **Spotlight Command Input:** Clean search bar with SF-style magnifying glass icon, live `44×44px` clear (`×`) button, and global `⌘K` / `Ctrl K` focus shortcut pill.
- **Category Filter Tabs:** Instant switching between **All**, **Apps**, **Files**, **Actions**, and **Docs** with live query-aware counts (`tabular-nums`).
- **Real-Time Filtering & Highlighting:** Matches across 16 curated Apple-ecosystem items with safe DOM-node `<mark>` substring highlighting and relevance ranking.
- **2-Column Desktop Split Preview:** Displays filtered results on the left and a rich preview pane on the right featuring local SVG file thumbnails (`images/roadmap-preview.svg`, `images/tokens-preview.svg`, `images/file-icon.svg`), metadata grid, tags, and interactive **Open / Run Action** and **Copy Path** controls.
- **Keyboard Navigation & Recent Searches:** Full `ArrowUp` / `ArrowDown` row selection, `Enter` execution with Apple glass toast notifications (including live **Toggle Focus Mode** status indicator), `Escape` reset, and clickable **Recent Searches** chips persisted in `localStorage`.
