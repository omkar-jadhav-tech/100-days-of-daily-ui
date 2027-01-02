# SOLA — Redeem Coupon

A zero-friction checkout with 1-tap perforated-ticket coupons, built with pure vanilla HTML, CSS, and JavaScript (no CDNs). Real local coffee photography, exact integer-rupee math, zero `₹₹`.

- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=147-3)

## Features

- Order review: Porcelain Pour-Over Brewer ₹2,400 + Artisan Reserve Beans ₹1,200 = ₹3,600 subtotal
- 1-tap coupons: `WELCOME20` (−₹720, Best Value), `FLAT500` (−₹500), `FREESHIP` (free express shipping)
- Manual code entry (auto-uppercase, secret `SOLA15` = 15% off, shake + hint on invalid codes)
- Live savings banner with one-tap remove; GST 12% on the discounted subtotal; `Pay ₹Total Now` CTA with confirmation sheet and Reset Demo
- Coupon state persists in `localStorage`

## Run locally

```bash
python -m http.server 8730 --bind 127.0.0.1
# open http://127.0.0.1:8730/
```
