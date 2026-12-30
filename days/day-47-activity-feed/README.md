# Day 47: Activity Feed — Team Activity

A calm, zero-overwhelm Linear/Figma-inspired team activity feed in Apple Light: real local avatars, one single clean filter pill strip (no search box, no stacked filter wall), grouped timeline (Today / Yesterday / Earlier This Week), spring quick reactions, inline quick reply, and Mark All Read — all persisted locally.

## Approach
- **Apple Light**: `#F5F5F7` canvas, crisp `#FFFFFF` container (`max-width: 780px`), ink `#1D1D1F`, secondary `#6E6E73`, Apple Blue `#0071E3` unread dot/active pill. Single light theme, no toggle, compact non-sticky 55px header.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN. Inline Lucide-style SVG badges (24×24, stroke-width 1.8) and data-URI favicon; safe DOM APIs only; defensive `localStorage`.
- **Uncluttered by design**: exactly one horizontal pill strip (`All / Mentions / Releases / Comments`, `overflow-x: auto`, `flex: 0 0 auto`, gap 8px, ≥44px pills); spring `cubic-bezier(0.34, 1.56, 0.64, 1)` reactions; `tabular-nums` on counts/times; zero overlap at 320/390px.

## Features
- **Grouped timeline**: 10 activities across Today/Yesterday/Earlier This Week with real avatars, event-type Lucide badges, relative timestamps, and contextual preview chips (`v2.4.0 release`, Figma frame, `PR #148`).
- **Read state**: unread dot + live "3 unread" pill; clicking an unread item marks it read; **Mark All Read** clears all — persisted.
- **Quick reactions**: 👏 🔥 ❤️ tactile pills with live counters (44px touch areas), persisted.
- **Inline Quick Reply**: Reply toggle on comment/mention items appends your reply into the thread immediately — persisted across reload.

## Assets
- **Real local avatar photography** in `./images/` (5 portraits, 17–50 KB each). No crude SVG faces.

## Technical Validation
- **Storage key**: `dailyui_day47_activity_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained.

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=97-251)
- **Live Demo**: `days/day-47-activity-feed/` (GitHub Pages)
