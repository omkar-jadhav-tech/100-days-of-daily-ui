# Daily UI Challenge — Day 2: Premium Credit Card Checkout

A premium, fully interactive credit-card checkout built with React + TypeScript + Vite + Tailwind CSS v4 + Lucide icons, implementing a supplied Figma design.

> **Mock payment only** — fictional test data, no real gateway, nothing is stored or transmitted. Never enter a real card number or CVV.

![Desktop checkout](screenshots/app-desktop.png)

| Mobile checkout | Payment successful |
|---|---|
| ![Mobile checkout](screenshots/app-mobile.png) | ![Payment successful](screenshots/app-success.png) |

## Features

- **Live card preview** — CSS 3D pointer-tilt and glare, flips to the card back when the CVV field is focused (plus a "Show card back" toggle with `aria-pressed`), brand-tinted faces
- **Card brand detection & formatting** — Visa, Mastercard and Amex (4-6-5 grouping), with Luhn, expiry and per-field validators
- **Accessible form** — labels, hints, `aria-invalid` / `aria-describedby`, inline errors with focus moved to the first invalid field, skip-to-payment link
- **Payment method tabs** — Card / Apple Pay / PayPal (CVV is cleared whenever you leave card entry)
- **Order summary** — Aria Pro Headphones quantity stepper (1–3), free shipping, 8% tax, live-updating subtotal/total and Pay button; compact total bar on mobile
- **Mock payment simulator** — deterministic in-process processor (~1.6s) covering success, generic decline and insufficient-funds decline
- **Success receipt** — brand + last 4 only, with a "Continue shopping" reset; `prefers-reduced-motion` support throughout

## Tech stack

| Technology | Version |
|---|---|
| React | ^19.3.1 |
| TypeScript | ~7.0.2 |
| Vite | ^8.4.0 |
| Tailwind CSS | ^4.3.5 (via `@tailwindcss/vite`) |
| Lucide React | ^1.89.0 |
| Lint | oxlint ^1.94.0 |

## Getting started

Prerequisites: [Node.js](https://nodejs.org/) 18+ and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # type-checks (tsc -b) and builds to dist/
npm run preview    # preview the production build
npm run lint       # oxlint
```

## How to test it

These are the well-known fictional industry test card numbers — safe demo data, not real cards.

| Scenario | What to enter |
|---|---|
| **Successful payment** | Click **Use test card** (`4242 4242 4242 4242` · Jane Doe · 12/30 · CVV `123`), then **Pay $365.04** |
| Amex | `3782 822463 10005`, CVV `1234` (4-6-5 formatting, brand detection) |
| Mastercard | `5555 5555 5555 4444` or `2223 0031 2200 3222` |
| Decline | `4000 0000 0000 0002` (CVV is cleared after the attempt) |
| Insufficient funds | `4000 0000 0000 9995` |
| Invalid | Submit empty, or `4242 4242 4242 4241` (fails Luhn), expiry `01/20`, short CVV → inline errors with focus moved to the first error |
| Quantity | Use −/+ on Aria Pro Headphones (1–3); subtotal/tax/total and the Pay button update live |

Other interactions: pointer-tilt 3D card (CSS transforms — see the 3D note below), Card / Apple Pay / PayPal method tabs, reduced-motion support.

## Architecture

```
src/
  App.tsx                        orchestration: checkout state machine (idle → processing → success/declined)
  lib/card.ts                    brand detection, formatting, Luhn, expiry + field validators (pure)
  lib/mockPayment.ts             deterministic in-process simulator (1.6s), returns brand+last4 only
  lib/cn.ts                      class-name helper
  components/
    CreditCardPreview.tsx        live card preview: CSS-3D tilt/flip/glare, brand-tinted faces
    PaymentForm.tsx              accessible form: labels, hints, aria-invalid/describedby, test-card autofill
    OrderSummary.tsx             derived totals (subtotal, free shipping, 8% tax), quantity stepper
```

**Security posture:** card number/CVV live only in transient React state — never persisted (no localStorage/cookies/URL), never logged, never sent over the network (the mock processor is in-process). CVV is cleared after every attempt; the full PAN is cleared on success; the receipt shows brand + last 4 only. No database and no environment variables are used.

**3D decision:** WebGL (Three.js) was deliberately *not* used for the card preview — canvas text would blur and be invisible to screen readers, and it would add bundle weight the form doesn't need. The preview uses CSS 3D instead — pointer tilt, flip-on-CVV, glare — at zero bundle cost, degrading gracefully with `prefers-reduced-motion` and coarse pointers.

## Screenshots

In [`screenshots/`](screenshots/): `app-desktop.png`, `app-mobile.png`, `app-success.png` (running app) and `figma-desktop.png`, `figma-mobile.png` (Figma design).

## Figma design

[Day 2 — Premium Credit Card Checkout](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-44) — frames: *Desktop - Checkout*, *Mobile - Checkout*, *Success - Payment Confirmed*, *Notes - States & Tokens*. The React app implements this design.

## Daily UI Challenge

Day 2 of 100 — Credit Card Checkout.
