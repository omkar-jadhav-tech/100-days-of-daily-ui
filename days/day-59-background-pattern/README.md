# TRAMA — Background Pattern Studio

A minimalist architectural background-pattern studio with pure vanilla HTML, CSS, and JavaScript (no CDNs). Patterns are generated as seamless inline SVG and tested live inside real UI contexts.

- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=143-9)

## Features

- 5 seamless patterns: Micro Dot Grid, Architectural Graph, Soft Diagonal Hatch, Topographic Wave, Isometric Mesh
- Live context stage with 3 switchable previews: Landing Hero, Editorial Blog, E-Commerce Card
- Precision controls only: Scale (16–64px), Opacity (4–35%), 4 tints (Slate, Apple Blue, Sage, Warm Sand)
- Live CSS snippet that always matches the current pattern/scale/opacity/tint, plus one-click **Copy CSS** / **Copy SVG** with toast
- Settings persist in `localStorage`

## Run locally

```bash
python -m http.server 8730 --bind 127.0.0.1
# open http://127.0.0.1:8730/
```
