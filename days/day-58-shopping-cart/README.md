# KINT — Shopping Bag

A minimalist apparel & sneakers shopping bag with pure vanilla HTML, CSS, and JavaScript (no CDNs), real local product photography, and exact integer-rupee math.

- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=143-6)

## Features

- Three pre-loaded items (Court Low Sneaker ₹4,995 · Heavyweight Crew ₹2,495 · Studio Cap ₹1,295) with size/color pills and quantity steppers
- Live free-express-shipping progress bar (threshold ₹5,000) with spring fill
- Promo code `SAVE10` = 10% off subtotal (removable pill, shake on invalid code)
- Exact summary rows: Subtotal, Promo Discount, Shipping (Free ≥ ₹5,000 else ₹249), Estimated GST (12%), Total — one `formatINR()` helper
- Remove with Undo toast, Guest Checkout / Sign In segment, animated order-confirmation sheet
- Bag, promo, and mode persist in `localStorage`

## Run locally

```bash
python -m http.server 8730 --bind 127.0.0.1
# open http://127.0.0.1:8730/
```
