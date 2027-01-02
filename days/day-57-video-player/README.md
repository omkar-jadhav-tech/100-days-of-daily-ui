# CINEA — Video Player

An Apple TV+ / Vimeo-style cinema player built with pure vanilla HTML, CSS, and JavaScript (no CDNs), wrapping the real local feature film in `media/feature.mp4` (plus `clip-2.mp4` / `clip-3.mp4` for Up Next).

- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=143-3)

## Features

- Custom scrubber with chapter markers computed from `video.duration` (Intro, Craft & Light, Motion Study, Closing Sequence)
- Play/pause with center tap feedback, ±10s skip, live timecodes, mute + volume slider, CC captions overlay, speed pill (0.75×–2×), theater mode, fullscreen
- Keyboard shortcuts: Space, ArrowLeft/ArrowRight, M (mute), C (captions)
- Chapter pills and an Up Next strip switching between the three local clips
- Volume, speed, captions, and current clip persist in `localStorage`

## Run locally

```bash
python -m http.server 8730 --bind 127.0.0.1
# open http://127.0.0.1:8730/
```

Note: a Range-capable static server (e.g. GitHub Pages) gives instant seeking on the 55 MB feature file.
