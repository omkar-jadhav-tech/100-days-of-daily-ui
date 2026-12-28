# Day 12 — E-commerce Shop

A same-to-same recreation of the selected **Desktop** and **Mobile** frames from the Community *E-Commerce Complete UI Kit*, built as a fully working vanilla HTML5 / CSS3 / JavaScript storefront. No frameworks, no dark/light toggle, no unrelated sections.

![Day 12 — E-commerce Shop preview](screenshots/preview.png)

## Figma design

[View the new Figma file — *Daily UI 012 — E-commerce Shop*](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=59-179)

The file contains two pixel-identical frames recreated from the two selected reference frames:

- **Desktop — Homepage 2 (`2:5686`)** — 1531 × 6096
- **Mobile — Frame 811 (`2:5693`)** — 571.27 × 5638.38

The source frames in the Community kit are flattened bitmaps, so each recreated frame preserves the exact original artwork at its exact dimensions. All 27 product/lifestyle images used by the website were extracted at high resolution from the same reference export and are stored locally in `images/`.

## Features

- **Faithful page structure** — dismissible announcement bar, header with search/account/bag, peach hero with floating avatars and 72k+ happy customers badge, six-logo brand strip, New Arrivals carousel, Shop Collection, eight Best Seller products, split promotion banner, four service cards, Instagram grid, newsletter band, and dark footer.
- **Category filters** — All / Headphones / Earbuds filter the product grids with a clear active state.
- **Wishlist** — heart toggle on every product card, persisted in `localStorage` (`vicreate_wishlist`).
- **Quick View** — click a product image or name to open an accessible modal with a large image, rating, price, description, quantity control and Add to cart. Closes via ×, backdrop or Escape.
- **Cart drawer** — smooth slide-over panel with backdrop; line-item thumbnails, prices and quantities, `+ / −` controls, remove item, live subtotal, and header bag-badge sync. Cart persists in `localStorage` (`vicreate_cart`).
- **Checkout state** — Checkout shows an order-confirmation state and clears the cart; reopening shows an empty-cart state.
- **Mobile navigation** — hamburger opens a slide-in menu with backdrop, matching the Mobile reference frame.
- **Search overlay** — filters products by name from the header search icon.
- **Newsletter** — inline email validation with success and error feedback.
- **Live countdown** — promotion timer updates every second.
- **Accessibility & responsive** — semantic landmarks, labelled icon buttons, focus-visible rings, focus trap/return in overlays, `prefers-reduced-motion`, explicit `width`/`height` on every inline `<svg>`, `box-sizing: border-box`, `overflow-x: hidden`, and no horizontal overflow at 320, 390, 768 or 1440 px.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page markup for every design section and overlay |
| `styles.css` | Design tokens, responsive layout, components and animations |
| `script.js` | Filters, wishlist, Quick View, cart drawer, checkout, search, newsletter and countdown |
| `images/` | 27 locally stored high-resolution product and lifestyle images |
| `screenshots/preview.png` | Verified desktop (1440×900) screenshot |

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000/days/day-12-e-commerce-shop/
```
