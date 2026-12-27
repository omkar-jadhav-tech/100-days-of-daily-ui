# Day 24 — Boarding Pass

An interactive Apple Wallet-inspired **Boarding Pass** interface featuring crisp `#F5F5F7` canvas styling, realistic semicircular ticket perforation notches, live flight leg switching (`AI 131` `BOM → LHR` and `AI 130` `LHR → BOM`), a scannable PDF417 boarding barcode with brightness-boost mode, 3D pass details flip, and an *Add to Wallet* confirmation flow — built in pure Vanilla HTML5 / CSS3 / JavaScript with zero external dependencies.

![Day 24 — Boarding Pass preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 24 Desktop frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=21-9)
- [Day 24 Mobile frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=21-10)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-24-boarding-pass/
- **Repository path:** `days/day-24-boarding-pass/`

## Features

- **Apple Light Wallet Pass Aesthetic:** Crisp white boarding pass surface on `#F5F5F7` with clipped sky-blue/indigo ambient radial tints, subtle glass sheen, `#0071E3` accents, pulsing `#34C759` `On Time` status indicator, and semicircular ticket perforation notches.
- **Outbound / Return Segmented Switcher:** Smoothly transitions all flight details (`AI 131` `BOM → LHR` vs `AI 130` `LHR → BOM`), departure/arrival times, terminal/gate, seat, sequence number, and deterministic PDF417 barcode.
- **Scanner Brightness-Boost Mode:** Clicking or activating the perforated barcode stub dims surrounding UI and elevates the PDF417 barcode to high-contrast scanner luminance (`Escape` or tap again to dismiss).
- **3D Pass Details Flip:** Smoothly flips the pass to reveal baggage allowance (`2×23 kg Checked · 12 kg Cabin`), lounge access (`Maharaja Lounge · Gate 46B`), gate walking time, aircraft (`Airbus A350-900`), e-ticket, and airline support info, with an accessible `"Back to Boarding Pass"` return button.
- **Add to Wallet Action:** Pill button with Apple Wallet icon, animated emerald confirmation state, and `aria-live` toast notification (`"Added to Apple Wallet"`).
- **Accessible & Responsive:** `tabular-nums` alignment, `44×44px` minimum touch targets, `prefers-reduced-motion` support, and clean responsive scaling across `1440×900`, `390×844`, and `320×568` viewports with zero horizontal overflow.
