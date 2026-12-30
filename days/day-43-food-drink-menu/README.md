# Day 43 — Food / Drink Menu: Forno & Brew

Warm editorial menu for a wood-fired kitchen and slow coffee bar. Pure
Vanilla HTML/CSS/JS, zero CDN, single light theme.

## Run

Open `index.html` directly, or serve the folder with any static server
(e.g. `npx serve .` from this folder). No build step.

## Files

- `index.html` — header, chef's picks carousel shell, filters, menu grid,
  customise sheet, order drawer, floating bag bar.
- `style.css` — FORNO & BREW theme (canvas `#FAF8F5`, terracotta `#C84B31`,
  veg green `#2E7D4F`), mobile-first, `prefers-reduced-motion` support.
- `script.js` — item data with per-item size/base/add-on options, exact
  rupee math, filters, carousel dots, customise sheet, bag + drawer,
  defensive localStorage.
- `images/` — staged photos (used as-is, `object-fit: cover`).
- `screenshots/` — placeholder for real captures (no fake preview yet).

## Image mapping

| Menu item | Image | Category |
| --- | --- | --- |
| Truffle Burrata Margherita | `pizza-margherita.jpg` | Pizza |
| Hot Honey Pepperoni Pizza | `pizza-pepperoni.jpg` | Pizza |
| Charred Pesto & Roasted Pepper Pizza | `pizza-slice.jpg` | Pizza |
| Iced Madagascar Vanilla Oat Latte | `iced-coffee.jpg` | Drinks |
| Cardamom Rose Latte | `latte-art.jpg` | Drinks |
| Slow Cold Brew · Vanilla Cream | `coffee-cup.jpg` | Drinks |
| Spicy Basil Pesto Trofie Pasta | `pesto-pasta.jpg` | Small Plates |
| Burrata & Heirloom Tomato Salad | `burrata-salad.jpg` | Small Plates |
| Grilled Peach & Burrata Bowl | `burrata-salad.jpg` (shifted crop) | Small Plates |
| Pistachio Tiramisu Sundae | `tiramisu-dessert.jpg` | Desserts |
| Berry Basque Cheesecake | `berry-dessert.jpg` | Desserts |
| Classic Espresso Tiramisu Cup | `tiramisu-dessert.jpg` (shifted crop) | Desserts |

Chef's Picks carousel: margherita, pesto-pepper pizza, iced vanilla oat
latte, pistachio tiramisu — scroll-snap with 44px prev/next arrows (≥640px)
and always-visible dots.

## Customisation & math

Prices are whole rupees. Per item type, the sheet offers:

- **Pizza** — Size `9"` base / `12"` +₹180 / `15"` +₹340; Crust Sourdough
  Thin / Neapolitan Classic (base) / Gluten-Free +₹90; add-ons e.g.
  Extra Burrata +₹120, Truffle Drizzle +₹90.
- **Drinks** — Size Regular / Large +₹60; Milk Whole / Oat +₹30 /
  Almond +₹40; add-ons e.g. Extra Espresso Shot +₹50.
- **Plates & desserts** — their own size, finish/style and add-on lists
  defined per item in `script.js`.

Live total = `(base + sizeΔ + baseΔ + Σadd-ons) × qty (1–9)`, displayed
with `toLocaleString('en-IN')` and tabular numerals.

Worked example: Margherita ₹549 + 12" ₹180 + Gluten-Free ₹90
+ Extra Burrata ₹120 + Truffle Drizzle ₹90 = **₹1,029** per pizza;
×2 = ₹2,058. GST 5% = ₹103 (rounded), grand total **₹2,161**.
Verify with `node -e` against `computeUnitPrice` / `cartTotals` exported
from `script.js` (the script guards DOM code when `document` is absent).

## Bag & persistence

Floating bag bar appears when the bag is non-empty. The drawer shows
line options, quantity steppers, remove, subtotal, GST 5% and grand
total; *Place Order* shows an animated confirmation with an order id and
clears the bag.

Bag persists under localStorage key **`dailyui_day43_menu_v1`** and is
validated on load (unknown items / bad numbers are dropped). Reloading
restores the header badge, floating bar and drawer.

## Accessibility notes

44px targets, visible focus rings, `role="dialog"` sheets with
Escape-to-close and a focus trap-ish Tab cycle, focus restored on close,
`aria-live` quantity and toast, `prefers-reduced-motion` disables
carousel smoothing and check animation. All dynamic content is built
with DOM nodes (`textContent` / `createElement`) — no `innerHTML`.

## Figma

[View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=83-329)

## Screenshots

TBD — capture real screenshots into `screenshots/` (do not fake a preview).
