# Day 46: Invoice — Kroma Digital Studio

A crisp Stripe/Apple-style client invoice (`INV-2026-046`) on a porcelain backdrop: itemized services, exact verified rupee math (Subtotal ₹1,60,000 − 25% Deposit ₹40,000 = Balance Due ₹1,20,000), a frosted UPI/Card payment sheet that morphs the invoice to **Paid**, copy-payment-link toast, and a clean print stylesheet.

## Approach
- **Apple Light**: `#F5F5F7` backdrop, centered `#FFFFFF` invoice sheet (`max-width: 820px`), ink `#1D1D1F`, secondary `#6E6E73`, Apple Blue `#0071E3` pay action, amber `#D97706` "Due in 5 days" badge → emerald `#1F7A4C` "Paid". Single light theme, no toggle.
- **Zero-dependency vanilla**: Pure HTML5/CSS3/JavaScript, no CDN. Inline Lucide-style SVGs and data-URI favicon; safe DOM APIs only; defensive `localStorage`; issue/due dates computed with local timezone helpers (never `toISOString().slice(0, 10)`); all money via `toLocaleString('en-IN')` with `tabular-nums`.
- **Mobile-first**: services table collapses to stacked rows at 320/390px with zero clipping; action buttons ≥46px, `flex: 0 0 auto`, gap ≥8px, zero overlap; `[hidden]` guard keeps the Paid stamp/row correctly hidden until payment.

## Features
- **Exact math (asserted in code)**: ₹45,000 + ₹85,000 + ₹30,000 = ₹1,60,000 subtotal; 25% deposit −₹40,000 (Rec. Dec 10, 2026); **Balance Due ₹1,20,000**.
- **Payment sheet**: UPI/Card tabs → animated green checkmark receipt; status badge morphs to Paid, balance becomes ₹0, celebratory sparkle on the client note card; **Reset Demo** restores the Due state. Persists across reload.
- **Copy Payment Link** (toast) and **Print / Save PDF** (`window.print()` + `@media print`).

## Assets
- No photography (typographic invoice). `images/.gitkeep` tracked so CI stays green on Linux.

## Technical Validation
- **Storage key**: `dailyui_day46_invoice_v1`
- **Math assert**: `160000 − 40000 === 120000` (`console.assert` in `script.js` + Node-verified)
- **JS syntax check**: `node --check script.js`
- **Zero runtime CDNs**: verified self-contained.

## Links
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=97-132)
- **Live Demo**: `days/day-46-invoice/` (GitHub Pages)
