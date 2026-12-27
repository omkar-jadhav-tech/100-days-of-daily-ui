# Day 23 — Onboarding

A faithful, responsive 3-step smart-home onboarding experience (`#FFFFFF` card surface, `#EF3024` primary red accent, soft `rgba(239, 48, 36, 0.3)` indicators, and dark-slate vector scenes), built as a zero-dependency vanilla HTML5 / CSS3 / JavaScript app with no build step. Adapted from the Community Figma onboarding UI in the *Daily UI 013–027* collection.

![Day 23 — Onboarding preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 23 Desktop frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=21-6)
- [Day 23 Mobile frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=21-7)
- [Community Onboarding Screen 1 (`01` — Manage your home)](https://www.figma.com/design/blSxeddykheEYr6U9TlfXl?node-id=785-59)
- [Community Onboarding Screen 2 (`02` — Link your home & Wi-Fi)](https://www.figma.com/design/blSxeddykheEYr6U9TlfXl?node-id=785-204)
- [Community Onboarding Screen 3 (`03` — Instant incident notifications)](https://www.figma.com/design/blSxeddykheEYr6U9TlfXl?node-id=785-302)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-23-onboarding/
- **Repository path:** `days/day-23-onboarding/`

## Features

- Three interactive onboarding screens with local vector illustrations (`images/step1-frame.svg`, `images/step1-group4.svg`, `images/step2-frame.svg`, `images/step3-frame.svg`) and GPU-accelerated slide/fade transitions (`transform` and `opacity`).
- Animated `01` / `02` / `03` vertical tick indicator synced above clickable pagination dots (`aria-label="Step X of 3"`, `aria-current="step"`).
- Progressive control hierarchy: `Skip` and `Next` on Steps 1–2, an unobtrusive top-left `Back` button on Steps 2–3, and the full-width `#EF3024` **GET STARTED** CTA on Step 3.
- Full keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`), touch/pointer swipe gestures, screen-reader live announcements (`aria-live="polite"`), and `prefers-reduced-motion` support.
- Completion and skipped welcome state (`images/complete.svg`) with a **Replay Onboarding** action to restart the flow cleanly.
- Responsive across mobile (`320×568`, `390×844`), tablet (`768×1024`), and desktop (`1440×900`) with `44×44px` minimum touch targets and zero external network requests.
