# Day 28 — Contact Us

Apple Light frosted-glass studio hub featuring a left info rail with online badge and one-click copy channels, plus a right smart form with a sliding `Support` / `Sales Inquiry` / `Book a Call` segmented control, 5-day date strip, IST time slot pills, validation shake, and an animated green confirmation card with Booking/Ref ID.

## Features
- **Apple Light Frosted-Glass Aesthetic:** Porcelain `#F5F5F7` canvas with `#0071E3` / `#5856D6` ambient radial tint, `backdrop-filter: blur(28px) saturate(180%)` translucent surfaces, crisp `1px` specular borders, and SF-Symbols-style inline SVG icons (`1.9px` rounded strokes).
- **Left Info Rail:** Brand lockup with "Specialists Online" status dot, three contact method cards (Studio Direct Line, Priority Concierge email, Cupertino Flagship address), each with a one-click Copy button showing a `Copied!` toast, live Cupertino studio clock, and service benchmarks (`< 4 min` avg reply, `99.4%` first-contact resolution).
- **Right Smart Form Panel:** Sliding segmented control (`Support`, `Sales Inquiry`, `Book a Call`) with shared name/email fields, tab-specific fields (device + priority + issue for Support; company + solution area + team size for Sales; studio location + 5-day date strip + IST time-slot pills + agenda for Book a Call), `tabular-nums` counters, validation shake on submit, and an animated green confirmation card with Reference ID copy and optional calendar (.ics) action.
- **Responsive:** 2-column hub on desktop (`1440×900`), stacked single-column on mobile (`390×844`, `320×568`), zero horizontal overflow.
- **Persistence:** `localStorage`-backed form state via safe DOM APIs; `prefers-reduced-motion` respected for all spring animations.

## Design Tokens
- **Canvas:** `#F5F5F7` (with `#0071E3` / `#5856D6` radial ambient tint)
- **Primary Text:** `#1D1D1F`
- **Secondary Text:** `#6E6E73`
- **Accent Blue:** `#0071E3`
- **Success Green:** `#34C759`
- **Frosted Backdrop:** `blur(28px) saturate(180%)`
- **Touch Targets:** `44×44px` minimum

## Live Demo
https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-28-contact-us/

## Figma Design
https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=46-2
