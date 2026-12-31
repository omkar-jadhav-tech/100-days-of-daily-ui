# Day 49: Notification — Frosted Notification Stack

An Apple iOS/macOS-style frosted notification stack with a live trigger studio: semantic Lucide app badges, real inline actions (Mark Taken, Snooze, Quick Reply, Install progress, Join Link), a Focus/Mute switch, Clear All with Undo, and spring-dropping triggered notifications — all persisted locally.

## Approach
- **Apple Light frosted glass**: `#F5F5F7` porcelain canvas with a soft sky wash, cards `rgba(255,255,255,.88)` + `backdrop-filter: blur(24px) saturate(180%)`, 1px `rgba(29,29,31,.07)` hairline, ink `#1D1D1F`, secondary `#6E6E73`. Semantic accents: Messages `#0071E3`, Health `#34C759`, System `#5856D6`, Calendar `#FF9500`. No dark toggle, no challenge eyebrow.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN. Inline Lucide SVGs (24×24, stroke-width 1.8), data-URI favicon, safe DOM APIs only, defensive `localStorage`, spring `cubic-bezier(0.34, 1.56, 0.64, 1)` motion with `prefers-reduced-motion`.
- **Mobile-first**: compact ≤56px single-line header (title, unread pill, Focus switch, Clear All); every control ≥44px, `flex: 0 0 auto`, gap ≥8px, zero overlap at 320/390px; `[hidden]` guard + global focus-visible.

## Features
- **Health Reminder** — Mark Taken (emerald done state) + Snooze 15m (`Snoozed · 15m` badge).
- **Message from Ananya Deshmukh** (real local avatar) — expandable Quick Reply that sends and shows "Replied".
- **Studio OS 3.2 Update** — Install Now with live 0% → 100% progress bar → "Updated".
- **Design Critique** — Join Link toast + Dismiss.
- **Trigger Studio** — `+ Message` / `+ Reminder` / `+ App Update` spring-drop fresh notifications into the stack with live unread-count increments.
- **Clear All + Undo** toast restore; Focus/Mute switch silences the chime indicator. Everything persists.

## Assets
- **Real local portraits** in `./images/` (`avatar-ananya.jpg`, `avatar-rahul.jpg`).

## Technical Validation
- **Storage key**: `dailyui_day49_notifications_v1`
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained.

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=100-3)
- **Live Demo**: `days/day-49-notification/` (GitHub Pages)
