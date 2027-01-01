# LUMINA — Breadcrumbs

A flagship-store breadcrumbs showcase built with pure vanilla HTML, CSS, and JavaScript (no CDNs). The default landing view is a full four-level product page — **Store › Audio › Headphones › Studio Pro** — with a frosted breadcrumb bar, macOS-style inline sibling dropdowns, a mobile `…` collapse popover, matched studio photography, finish swatches, and a persisted bag.

- **Live page**: `index.html`
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=141-12) — Day 056 [V2] page, Desktop frame.

## Run locally

```bash
python -m http.server 8730 --bind 127.0.0.1
# open http://127.0.0.1:8730/
```

State (current trail + bag count) persists under the `lumina_day56_fresh_v3` localStorage key.
