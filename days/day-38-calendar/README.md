# Day 38: Calendar - Apple Style Frosted Scheduler

A premium, mobile-first calendar application inspired by the Apple Calendar "Frosted" aesthetic. Built with vanilla JavaScript, CSS Backdrop-filters, and a custom Gregorian engine.

## Approach
- **Mobile-First Design**: Optimized for touch with large hit areas and a responsive 2-column layout that stacks on smaller screens.
- **Frosted Aesthetic**: Utilizes CSS `backdrop-filter: blur()` and semi-transparent backgrounds to achieve the signature Apple glassmorphism effect.
- **Gregorian Engine**: A custom vanilla JS implementation for date math, month navigation, and year handling without external libraries.
- **Event Management**: LocalStorage-backed persistence with the key `dailyui_day38_calendar`.

## Features
- **Real-time Navigation**: Smooth transitions between months and years.
- **Today Sync**: Quick jump to current date.
- **Color-coded Categories**: Work (Red), Personal (Green), Design (Purple), Deadline (Orange).
- **Event CRUD**: Add and delete events with a modern frosted modal interface.
- **Responsive Grid**: Desktop landscape layout vs Mobile vertical flow.
- **Accessibility**: Tabular numbers for alignment, aria-labels for controls, and `prefers-reduced-motion` support.

## Assets Provenance
- **Icons**: Authentic Lucide Icons (calendar, chevron-left, chevron-right, plus, clock, map-pin, link, bell, trash-2, check). Icons are inlined as SVG paths for zero external dependencies.
- **Typography**: System font stacks (San Francisco on macOS/iOS, Segoe UI on Windows).
- **Favicon**: Inline SVG data-URI.

## Source Fidelity Tokens
- `apple-calendar-frosted-scheduler`
- `mobile-first-grid`
- `vanilla-gregorian-engine`
- `localstorage-persistence`

## Technical Details
- **Storage Key**: `dailyui_day38_calendar`
- **JS Validation**: `node --check script.js` (Validated)
- **Zero Runtime CDNs**: No external CSS/JS libraries.

## Links
- **Live Demo**: [https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-38-calendar/](https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-38-calendar/)
- **Figma Design**: [https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-6](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=72-6)
