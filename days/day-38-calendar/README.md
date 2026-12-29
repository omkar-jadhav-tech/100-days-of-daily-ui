# Day 38: Calendar - Apple Style Frosted Scheduler

A mobile-first calendar and daily scheduler inspired by Apple Calendar's light frosted-glass aesthetic. Built with pure Vanilla HTML5, CSS3, and JavaScript using a local-timezone Gregorian engine, interactive Month/Year popover picker, and persistent event management.

## Approach
- **Mobile-First Architecture**: Designed from `320px`/`390px` viewports upward with 44px touch targets, horizontally scrollable category filter pills on mobile, and a two-column split workspace (`340px` rail + main agenda) on desktop (`>=960px`).
- **Apple Light Frosted Aesthetic**: Uses `#F5F5F7` canvas, frosted `backdrop-filter: blur(20px)` white surfaces, `#0071E3` Apple Blue accent, `tabular-nums`, and soft ambient radial glows.
- **Local-Timezone Gregorian Engine**: Computes `YYYY-MM-DD` keys strictly from local `getFullYear()`, `getMonth()`, and `getDate()` components (never UTC `toISOString()`) with full leap-year handling (`1970–2099`).
- **Interactive Month/Year Picker**: Clicking the header month-year label opens a frosted popover with a 12-month grid and direct `1970–2099` year stepper/input.

## Features
- **Local-Time Today Sync**: Accurate current-day highlight badge, dynamic seeded schedule anchored to today, and one-tap **Today** snap.
- **Symmetrical Navigation & Dots**: Inline `<` / `>` SVG chevrons and colored multi-event dots directly beneath calendar day numbers.
- **Aligned Category Filters**: Custom SVG checkmark toggles in the desktop sidebar (`Work`, `Personal`, `Design`, `Deadline`) and filter pills on mobile, plus **Show all** / **Reset**.
- **List & Hourly Day Timeline**: Switch between rich event cards (with completion toggle, delete, duration badge, location, reminder alert, and daily summary strip) and a `07:00–21:00` hourly vertical timeline with a live current-time indicator line.
- **Event Creation Modal**: Accessible `+ New Event` sheet saving directly to `localStorage` under `dailyui_day38_calendar_v2`.

## Assets Provenance
- **Icons**: Vendored Lucide inline SVG paths (`chevron-down`, `chevron-left`, `chevron-right`, `plus`, `list`, `clock`, `map-pin`, `bell`, `check`, `trash-2`, `x`) — zero runtime CDN calls.
- **Typography**: System font stacks (`-apple-system`, `SF Pro Display`, `Segoe UI`, `Inter`, sans-serif).
- **Favicon**: Inline SVG data-URI.

## Color Categories
- **Work**: `#0071E3` (Apple Blue)
- **Personal**: `#10B981` (Emerald)
- **Design**: `#5E5CE6` (Indigo)
- **Deadline**: `#F43F5E` (Rose)

## Technical Details
- **Storage Key**: `dailyui_day38_calendar_v2`
- **Zero Runtime CDNs**: Self-contained HTML/CSS/JS with no external dependencies.

## Links
- **Live Demo**: [https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-38-calendar/](https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-38-calendar/)
- **Figma Design**: [https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-6](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-6)
