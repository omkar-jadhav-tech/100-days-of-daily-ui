# Day 36 — Special Offer

**Title:** AirStudio Pro — Solstice Edition (flash drop)
**Category:** E-commerce / Special Offer
**Date:** 29 Dec 2026

- **Live Demo:** https://100-days-ui-ux-challenge.vercel.app/days/day-36-special-offer/
- **Figma:** https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=66-193

## Approach

A single light frosted theme in the Apple Store / Sony flash-drop register: `#F5F5F7`
base with amber and blue radial washes, a glass hero card
(`rgba(255,255,255,.86)`, blur 28px), ink `#1D1D1F`, CTA `#0071E3`, coral `#FF3B30`
reserved for the discount badge and timer, green `#34C759` for savings/copied states.
System fonts, `tabular-nums` everywhere numbers appear. No theme toggle, no eyebrow.

- **Desktop (1440px):** one wide frosted hero, `max-width:1120px`, centred two-column
  grid. Left: real photo stage with a subtle ±8px float levitation (4s, scaled so no
  edge gaps show), a pulsing coral discount tag that follows the selected bundle, a
  quiet soundwave chip and a slow shimmer sweep. Right: small limited-drop badge,
  title, star rating row, HH:MM:SS countdown tiles, price block (struck MRP, large
  sale price, green Save pill), "Only 14 left" stock meter, one clean 3-card bundle
  radio selector (no duplicate pill row), the `SOLSTICE40` promo ticket, and a single
  full-width Claim Offer button.
- **Mobile (320–390px):** single column, 16px gaps, bundle cards stack full-width,
  every button is `min-height:48px` and `position:relative`. No fixed/overlapping
  elements; the stage caption hides and tiles shrink to fit 320px.
- **Countdown:** 48-hour drop persisted in `localStorage` (`day36:endsAt`); on expiry
  it rolls into a fresh 48h window. Ticks every second in tabular numerals.
- **Claim flow:** Claim Offer opens a frosted confirmation sheet (native `<dialog>`)
  with an itemised summary — bundle, original, discount %, savings, sale total, promo
  applied. "Claim & Reserve" plays an animated green stroke-draw check, flips the main
  button to "Offer Claimed ✓", and reveals an account-style claimed row. **Reset is
  always available** — "Change Bundle / Reset" in the sheet and "Reset offer" in the
  claimed row both clear the claim back to a fully selectable state; nothing becomes
  a dead disabled-only control. Picking a different bundle than the claimed one also
  releases the reservation. Claimed bundle + selection persist across reloads.
- **Promo copy:** clipboard API with a textarea fallback; the button morphs to green
  "Copied!" with a Lucide check for 2 seconds (with an `aria-live` announcement).
- `prefers-reduced-motion` disables the float, pulse, shimmer, soundwave and draws the
  success check instantly.

## Bundle math (verified)

Prices are derived by construction in `script.js` — `sale = round(orig × (1 − off/100))`,
`save = orig − sale` — and the static HTML matches. `node --check script.js` passes.

| Bundle | Contents | Off | Original (₹) | Sale (₹) | Save (₹) | Orig − Sale = Save |
|---|---|---|---|---|---|---|
| Solo Drop | 1× AirStudio Pro | 40% | 24,990 | 14,994 | 9,996 | ✓ |
| Creator Duo | Headphones + Hard Case | 45% | 28,990 | 15,945 | 13,045 | ✓ |
| Studio Pack | 2× AirStudio Pro | 50% | 49,980 | 24,990 | 24,990 | ✓ |

The hero discount tag, price block, bundle cards and dialog summary all re-render from
the same computed values when the bundle changes (tag shows 40% / 45% / 50%).

## Assets & provenance

All assets are local — zero runtime CDN requests. The favicon is an inline SVG data URI.

- **Hero photo:** `images/headphones-hero.jpg` (1400×933, 105,351 bytes) — matte black
  studio headphones on a vivid yellow backdrop, downloaded at build time with
  `curl -L --fail` from Unsplash:
  `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1400&auto=format&fit=crop`
  Visually verified on read: clean, sharp, non-watermarked product shot. Used as a real
  `<img width="1400" height="933">` — no SVG-product illustration anywhere.
- **Icons:** authentic Lucide SVGs downloaded at build time with
  `curl -L --fail https://unpkg.com/lucide-static/icons/<name>.svg` for `copy`, `check`,
  `clock`, `timer`, `package`, `headphones`, `briefcase`, `gift`, `shopping-bag`,
  `arrow-right`, `x`, `shield-check`, `truck`, `rotate-ccw` (lucide-static v1.96.0, ISC),
  then inlined at their use sizes with `stroke-width="1.8"`.

## Persistence (`localStorage`, `day36:*`)

- `day36:bundle` — selected bundle id (`solo` / `duo` / `studio`)
- `day36:claimed` — claimed bundle id, or absent when not claimed (Reset removes it)
- `day36:endsAt` — countdown end timestamp (ms); fresh 48h window when absent/expired
- `day36:promoCopied` — `"1"` after a successful copy

On reload the claimed state is restored **with the Reset controls visible and working**.

## Key IDs

`discountTag`, `cdH` / `cdM` / `cdS`, `priceOrig`, `priceSale`, `priceSaveText`,
`stockCount`, `stockFill`, `bundle-solo` / `bundle-duo` / `bundle-studio`, `promoCode`,
`copyBtn`, `copyLabel`, `claimBtn`, `claimLabel`, `claimedRow`, `claimedText`,
`resetClaimedBtn`, `claimDialog`, `dialogTitle`, `dBundle`, `dOrig`, `dDiscount`,
`dSave`, `dSale`, `dPromo`, `confirmClaimBtn`, `dialogResetBtn`, `dialogClose`, `srStatus`.

## Files

| File | Purpose |
|---|---|
| `index.html` | Semantic page, inlined Lucide icons, data-URI favicon, confirmation dialog |
| `styles.css` | Frosted Apple/Sony styling, responsive single-column mobile, reduced-motion |
| `script.js` | Bundle math by construction, countdown, copy, claim/reset, persistence |
| `images/headphones-hero.jpg` | Real hero product photo (Unsplash, see above) |

No screenshots are included in this folder (QA captures are taken separately).
