# Day 17 — Purchase Receipt

Apple Store (Apple BKC, Mumbai) digital receipt, built as a fully working vanilla HTML5 / CSS3 / JavaScript app with no build step. Designed in the *Daily UI 013–027* Figma collection.

![Day 17 — Purchase Receipt preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 17 frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=7-101)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-17-purchase-receipt/
- **Repository path:** `days/day-17-purchase-receipt/`

## Totals math (verified in `script.js` `recomputeTotals()`)

Item prices below are MRP **incl. GST** (Apple India style). The summary splits the
incl.-GST total back into excl.-GST + GST so every number reconciles exactly:

| Item | Unit price (incl. GST) | Qty | Line total |
| --- | ---: | ---: | ---: |
| AirPods Pro (3rd Gen) | ₹26,900 | ×1 | ₹26,900 |
| MagSafe Woven Cable (1m) | ₹4,900 | ×1 | ₹4,900 |
| AppleCare+ for AirPods Pro | ₹5,900 | ×1 | ₹5,900 |
| **Items total (incl. GST)** | | | **₹37,700** |

- Subtotal (excl. GST) = ₹37,700 ÷ 1.18 = ₹31,949.15 → **₹31,949** (rounded to nearest rupee)
- GST 18% (included in total) = ₹37,700 − ₹31,949 = **₹5,751**
- Delivery = **FREE (₹0)**
- **Total Paid = ₹31,949 + ₹5,751 = ₹37,700** ✓ (also equals the sum of line totals)

`script.js` recomputes these from the `data-price` attributes on load and asserts
`excl + gst === total`.

## Features

- Apple Light palette, frosted ribbon, perforated receipt with side notches and scalloped bottom edge
- Local SVG thumbnails: `images/airpods.svg`, `images/magsafe-cable.svg` (no external images)
- Copy tracking ID with clipboard API + textarea/`execCommand` fallback, "Copied!" state, `aria-live` status
- Decorative QR-style inline SVG (deterministic blocks + finder squares; labelled as a style recreation, not a functional QR)
- 5-star delivery rating: hover/focus preview, click to set, persisted in `localStorage` (`dailyui-day17-rating-v1`)
- Print / Save PDF via `window.print()` with clean `@media print` styles; Email Receipt shows a toast (no backend)
- `tel:` support link (000800 040 1966), apple.com/in link, `prefers-reduced-motion` support, 44px touch targets, tabular numerals on all prices/dates
