# Day 31 — File Upload (Vault)

A frosted-glass upload vault with a living cloud mascot, flying folder packets, and a simulated transfer queue that behaves like a real one — pause, resume, cancel, drag & drop and pick real files, with completed uploads remembered across reloads.

- **Live Demo:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-31-file-upload/
- **Figma:** https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=64-3

## Design approach

- **Single Apple Light theme** on a `#F5F5F7` canvas with soft ambient color orbs behind one large frosted vault panel (`rgba(255,255,255,0.84)` + `blur(28px) saturate(180%)`).
- **Mascot-first hero:** the cloud character floats at idle (`translateY ±6px`, 3s), blinks with staggered eye groups, and reacts to transfer state instead of sitting as decoration.
- **Storage meter** up top: "13.5 GB / 50 GB used" grows by the size of every completed file, animated with a `scaleX` fill.
- **Two-column layout** at ≥960px (mascot + dropzone left, queue right), stacking cleanly on mobile. Mobile-first, no horizontal overflow at 320px.

## Features

- **Cloud Mascot states** (classes on `#mascotWrap` / `#vaultPanel`):
  - Idle float + CSS blink (`scaleY` on eye groups, `transform-box: fill-box`, staggered).
  - `.is-dragging` on the vault while a file is dragged over the dropzone — pupils look up, portal ring glows stronger, mascot bounces faster.
  - `.is-complete` when every transfer finishes — happy closed-eye arcs swap in, the smile widens, and sparkle burst elements animate (2s celebration).
- **Flying folder packets:** six `images/cloud-packet.svg` packets arc from the upper-left toward the cloud portal via `offset-path` (transform fallback where unsupported). They only fly while something is uploading or being dragged; hidden under `prefers-reduced-motion`.
- **Dropzone:** dashed frosted zone with drag-over highlighting, a *Browse Files* label wired to a hidden multi-file input, and a prominent *Simulate Upload Batch* pill.
- **Transfer queue rows:** color-coded type chips (FIG indigo, PDF coral, PNG blue, ZIP slate), filename, size, live MB/s speed, an SVG circular progress ring, a linear progress bar, and Pause/Resume + Cancel/Remove buttons (44px touch targets). On completion the ring turns green and the checkmark stroke-draws itself.
- **Simulated engine:** a `requestAnimationFrame` loop random-walks each active file's speed (0.4–2.8 MB/s displayed), advances progress monotonically, queues staggered batch files, and freezes/restores individual files on Pause/Resume. Cancel fades the row out. Real picked/dropped `File` objects enter the same queue using their actual name/size, with the type chip derived from the extension.
- **Persistence:** completed files are saved to `localStorage` under `dailyui_day31_completed` as `{name, type, size}` and restored as completed rows on reload; the storage meter recomputes from the 13.5 GB base plus completed sizes. All storage access is wrapped in `try/catch`.
- **Seeded on first load:** `Aurora-Rebrand-Fig.fig` (248 MB) actively uploading at ~62%, plus completed `Brand-Guidelines.pdf` and `Hero-Render.png`.

## Design tokens

| Token | Value |
|---|---|
| Canvas | `#F5F5F7` |
| Frosted surface | `rgba(255,255,255,0.84)`, `blur(28px) saturate(180%)` |
| Ink | `#1D1D1F`, secondary `#6E6E73`, tertiary `#86868B` |
| Apple Blue | `#0071E3` |
| Green (complete) | `#34C759` |
| Coral (PDF chip / danger) | `#FF3B30` |
| FIG indigo chip | `#5E5CE6` |
| ZIP slate chip | `#636366` |
| Radius | 28px panel, 22px cards, 18px rows, 999px pills |
| Type | System SF stack; `tabular-nums` on sizes, speeds, percents, counts |
| Motion | Transform/opacity only; `prefers-reduced-motion` disables float, blink, packets |

## Files

- `index.html` — vault panel, mascot SVG, dropzone, queue shell
- `styles.css` — Apple Light theme, mascot/packet animation, queue rows, responsive rules
- `script.js` — transfer engine, drag & drop, file picker, persistence
- `images/cloud-packet.svg` — folder-packet asset used by the flying packets and header logo

Pure vanilla HTML/CSS/JS — no frameworks, no CDNs.
