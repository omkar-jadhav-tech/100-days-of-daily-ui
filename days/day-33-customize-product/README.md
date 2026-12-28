# Day 33 — Customize Product

A faithful recreation of the **B.play Home Speaker** product customizer (Figma community node **883-14**), built with pure vanilla HTML5, CSS3 and JavaScript — no frameworks, no CDNs, no webfonts.

**Live Demo:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-33-customize-product/

## Source design

Recreated from the Figma Community design, node **883-14** ("Customize Product" — B.play Home Speaker), from the master file:

https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=64-295

### Faithful recreation notes

- White `#FFFFFF` page canvas. Header matches Day 32: 3×3 dot-grid menu icon and the heavy **"Crowdfund."** wordmark (Poppins 800) on the left; bag button with a pink count badge, circular "KB" avatar, "Kate B." and a chevron on the right.
- Left product canvas (~52% on desktop, full-width top on mobile): an inline layered SVG speaker (`#productSvg`) — black geometric BeoPlay-S3-style rounded wedge body (`.product-body`), circular driver rings, a dot-pattern grille (`.product-grille` filled from an SVG `<pattern>`), a handle/driver-ring accent stroke (`.product-accent`), a large translucent pink glow circle (`#FF0060` at 18% opacity) overlapping the top with small pink dots, and an outlined "o" ring straddling the canvas/panel boundary. The canvas uses a deep charcoal radial gradient (`#141414` → `#2A2A2E`) so the white gallery text stays legible.
- Bottom-left of the canvas: three gallery dots (buttons, middle active) plus "Click image to view full size image gallery" in white at 80%.
- Right panel: `SPEAKERS` eyebrow (2px tracking), "B.play Home Speaker" H1 (Poppins 600, ~36px), live unit price under the title, the original description in Roboto `#9B9B9B` ("BeoPlay S3 draws heavily on geometry…"), and the details table (`#EAEAEA` border, 12px radius): Speakers — 2 x 35 Class D Amplifiers; Frequency range — 42 - 20000 Hz; Dimensions — 179 x 163 x 150 mm; Finish — live value.
- Footer carries the source link set on white: `© 2019 crowdfund. All Rights Reserved`, CONTACT / HELP / PRIVACY POLICY / TERMS OF USE, and X / Facebook / YouTube icons.
- The outlined source "Buy now for $399" pill sits beside the quantity pill, and a solid pink primary CTA does the adding.

## Customizer features & pricing rules

Base price **$399**. Every change recolors the product, updates the live unit price, and recomputes the total:

```
unitPrice = 399 + colorway + finish + (Large ? 80 : 0) + (engraving ? 12 : 0)
total     = unitPrice × quantity
```

| Option | Choices (add-on) | Effect |
| --- | --- | --- |
| Colorway (swatches) | Charcoal Black +$0 · Arctic White +$20 · Blush Pink +$30 · Mustard +$0 | Recolors `.product-body`, side face, `.product-accent` ring/handle, grille dots and engraving ink with a CSS fill transition |
| Finish (pills) | Matte Black +$0 · Gloss +$20 · Wool Fabric +$15 | Changes grille opacity/pattern density, shows a gloss highlight on Gloss, updates the details-table Finish row |
| Size (pills) | Compact +$0 · Large +$80 | Scales the product wrapper (1 → 1.12) |
| Engraving (text, max 20 chars) | +$12 when non-empty | Shows the text on the speaker (`#engravingText`, uppercased, contrast ink per colorway) with a `0/20` tabular counter |
| Quantity | − / value / +, 1–5 | Updates total; buttons disable at the bounds |

- **Buy now pill** — outlined 2px `#FF0060` pill beside the quantity pill; its label tracks the live unit price (`Buy now for $X`).
- **Add to Bag** (`#addToBagBtn`) — solid pink CTA showing the live total. Clicking adds the quantity to the header bag badge (pop animation), shows a toast ("Added to bag — B.play Home Speaker ($total)"), and persists.
- **Reset to Default** — restores Charcoal Black / Matte Black / Compact / quantity 1 / no engraving and the Front angle.
- **360 view row** — thumbnail (`images/product-thumb.svg` via `<img width height>`), rotate icon, "360 view" text and a `Front`/`Rear` angle label (`#angleLabel`). Clicking spins the product wrapper once (`rotateY 0 → 360deg`, 1.6s, `preserve-3d`). With `prefers-reduced-motion`, it instead instantly flips (`scaleX(-1)`) and toggles the angle label between Front and Rear.
- **Gallery dots** — clicking switches the glow/accent hue between pink, blue and amber, and moves the active dot.

## Persistence

Bag count and the last configuration are saved to `localStorage` under **`dailyui_day33_bag`**:

```json
{ "count": 2, "lastTotal": 798, "config": { "colorway": "arctic", "finish": "gloss", "size": "large", "qty": 2, "engraving": "KATE" } }
```

On load the bag count and the full configuration (colorway, finish, size, quantity, engraving) are restored and applied to the UI. Storage access is wrapped defensively so the page still works if storage is unavailable.

## Design tokens

| Token | Value |
| --- | --- |
| Page background | `#FFFFFF` |
| Ink | `#232326` |
| Accent pink | `#FF0060` (glow at 18% opacity) |
| Canvas | radial `#2A2A2E` → `#141414` |
| Muted text / lines | `#9B9B9B` / `#EAEAEA` |
| Colorways | `#232326`, `#F2F2F0`, `#F2B8C6`, `#E3B505` |
| Headings | `"Poppins", "Avenir Next", -apple-system, "Segoe UI", sans-serif` |
| Body | `"Roboto", -apple-system, sans-serif` |
| Radius | pills `999px`, canvas/dots `12–16px`, details table `12px` |

Fonts are referenced by stack only — nothing is downloaded. All prices/counts use tabular numerals, touch targets are at least 44px, and all animation respects `prefers-reduced-motion`.

## Responsive behaviour

- **Desktop (≥900px):** two columns — dark product canvas sticky on the left (~52%), customizer panel on the right.
- **Mobile:** stacked — canvas on top (`aspect-ratio: 4/3`), panel below with full-width control rows.
- Verified overflow-free at 320px, 390px, 768px and 1440px widths.

## Files

- `index.html` — markup (inline SVG data-URI favicon, dot-grid menu, layered inline speaker SVG, customizer groups)
- `styles.css` — mobile-first styles, charcoal canvas, 360 spin keyframes, reduced-motion rules
- `script.js` — pricing engine, colorway/finish/size/engraving/quantity logic, bag + persistence, gallery hues, 360 toggle (`node --check` clean)
- `images/product-thumb.svg` — speaker thumbnail used in the 360-view row (`<img width="56" height="45">`)
