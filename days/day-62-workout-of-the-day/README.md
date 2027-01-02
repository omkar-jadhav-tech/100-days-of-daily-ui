# PULSE — Workout of the Day

An Apple Fitness+-style daily WOD with pure vanilla HTML, CSS, and JavaScript (no CDNs): real studio photography, live scaling, educational form cues, and a guided timer with progress ring.

- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=147-6)

## Features

- Editorial hero with local formatted date, 3-stat row, and Beginner / Standard / Rx scaling that live-updates reps, work/rest times, and stats
- Guided WOD timer: coral progress ring, ticking countdown, Start/Pause, Skip/Next, Complete WOD → emerald celebration that increments the streak (6 → 7)
- 4-movement circuit with focus pills, completion checks, and expandable “Why It Helps & Form Cue” drawers
- Post-session recovery tip card with a persistent Log Habit toggle
- Level, streak, checks, completion, and habit persist in `localStorage` (no `toISOString` date bugs)

## Run locally

```bash
python -m http.server 8730 --bind 127.0.0.1
# open http://127.0.0.1:8730/
```
