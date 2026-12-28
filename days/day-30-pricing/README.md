# Day 30 — Pricing

Apple-style 3-tier SaaS Pricing (`Starter ₹0`, elevated `Pro` Most Popular, `Team` with live `3–20` seat stepper), sliding `Monthly` / `Yearly (Save 20%)` switch with animated `₹` prices, expandable `"Compare all features"` table, and Plan Selection confirmation modal with `18% GST` breakdown + `localStorage` `"Current Plan"` persistence.

## Features
- **Apple Light Frosted-Glass Aesthetic:** Porcelain `#F5F5F7` canvas with `#007AFF` / `#5856D6` ambient radial tint, `backdrop-filter: blur(28px) saturate(180%)` translucent surfaces, crisp `1px` specular borders, and SF-Symbols-style inline SVG icons (`1.9px` rounded strokes).
- **3-Tier Pricing Grid:** Starter (₹0 /mo, 1 seat), Pro (₹30/seat/mo, Most Popular), Team (₹30/seat/mo, 3–20 seats). All prices in `₹` (Indian Rupee).
- **Billing Switch:** Sliding Monthly / Yearly (Save 20%) toggle with animated price pop on change.
- **Team Seat Stepper:** Live `3–20` seat stepper with preset chips (3, 5, 10, 20) and dynamic `₹` total recalculation.
- **Compare All Features:** Expandable comparison matrix across Usage & Storage, Collaboration, and Security & Support categories.
- **Plan Selection Modal:** Confirmation modal with `18% GST` breakdown (Subtotal → GST → Total including GST) for Pro tier.
- **localStorage Persistence:** Remembers billing cycle, seat count, and the selected `"Current Plan"` (key `dailyui_day30_current_plan`); highlights the saved plan card on reload.
- **Responsive:** Works at `320×568`, `390×844`, and `1440×900` with zero horizontal overflow.
- **Accessibility:** ARIA labels, `tabular-nums` for numbers, `prefers-reduced-motion` respected for all spring animations.

## Design Tokens
- **Canvas:** `#F5F5F7` (with `#0071E3` / `#5856D6` radial ambient tint)
- **Primary Text:** `#1D1D1F`
- **Secondary Text:** `#6E6E73`
- **Accent Blue:** `#0071E3`
- **Success Green:** `#34C759`
- **Frosted Backdrop:** `blur(28px) saturate(180%)`
- **Touch Targets:** `44×44px` minimum

## Live Demo
https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-30-pricing/

## Figma Design
https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=46-4
