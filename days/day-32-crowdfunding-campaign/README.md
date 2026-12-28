# Day 32 — Crowdfunding Campaign

A faithful recreation of the Crowdfund campaign page for the **B.PLAY Bluetooth Speaker**, built with pure vanilla HTML5, CSS3 and JavaScript — no frameworks, no CDNs, no webfonts.

**Live Demo:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-32-crowdfunding-campaign/

## Source design

Recreated from the Figma Community design, node **873-14** ("Bluetooth Speaker" crowdfunding page), from the master file:

https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=64-103

### Faithful recreation notes

- Solid warm-yellow page background (`#FAD961`) with near-black ink (`#1B1B1B`) throughout — no gradients on the page itself.
- Header matches the source: 3×3 dot-grid menu icon and the heavy **"Crowdfund."** wordmark (~27px, 800 weight) on the left; circular "KB" avatar, "Kate B." and a chevron on the right.
- Center hero: `B.PLAY` eyebrow (600 weight, 2px letter-spacing), the large tight-tracked **"Bluetooth Speaker"** headline (clamped to ~68px on desktop), and the outlined pledge pill — `€71,398` in 600-weight 26px, a 20%-opacity vertical divider, then "pledged of €22,461 goal".
- The speaker is a hand-drawn local SVG (`images/speaker.svg`): matte-black rounded-rectangle body, top control panel with yellow brand dot, perforated dot grille built from an SVG `<pattern>` in `#333333`, carry-handle strap arc and side strap loops. Translucent white/yellow decorative circles overlap the top-right of the artwork, and the speaker bleeds toward the right/bottom edge on desktop.
- Progress bar (track `rgba(27,27,27,.15)`, solid ink fill capped at 100%) count-animates on load, followed by the "317% funded — goal exceeded" label. (The live-computed percentage is formatted to one decimal with trailing `.0` trimmed, so the mathematically exact value for €71,398 / €22,461 displays as 317.9%.)
- Four-stat row (Pledged / Funded / Backers / Days Left), the two feature blocks with their original copy ("ASSEMBLED IN DENMARK", "BUILD FOR PROFESSIONALS"), and the footer — `© 2019 crowdfund. All Rights Reserved`, CONTACT / HELP / PRIVACY POLICY / TERMS OF USE at 70% ink (hovering to full ink so links stay readable on yellow), plus X, Facebook and YouTube inline SVG icons.

## Features

- **Live campaign totals** — pledge amount, funded percentage, backer count and progress bar all update by JavaScript (ids: `pledgeAmount`, `statPledged`, `statFunded`, `statBackers`, `progressFill`, `fundedLabel`; `goalText` stays static).
- **Reward tiers** — Early Bird €25, Standard €59 and Pro €99 as radio-style selectable cards with a "Select" → "Selected" ring state.
- **Custom amount** — a €-prefixed number input that overrides the selected tier.
- **Pledge panel** — expands when a tier is chosen (or via "Back This Project", which scrolls to and focuses the panel) showing the selected tier and amount. Confirming a pledge increases the pledged total, recomputes the funded % (1-decimal trimming), adds one backer, animates all numbers and the bar, and shows a thank-you toast.
- **Persistence** — pledges and the bookmark state are saved to `localStorage` under `dailyui_day32_backing` (`{extraAmount, extraBackers, bookmarked}`) and restored on load. Storage access is wrapped defensively so the page still works if storage is unavailable.
- **Bookmark toggle** — pill button with `aria-pressed`; the bookmark icon fills solid ink when saved.
- **Share Campaign** — copies the campaign URL with `navigator.clipboard`, falling back to a temporary textarea + `execCommand`, with a "Campaign link copied" toast.
- **Motion & access** — count-up and panel animations respect `prefers-reduced-motion`; all money/percent/count values use tabular numerals; touch targets are at least 44px.

## Design tokens

| Token | Value |
| --- | --- |
| Page background | `#FAD961` |
| Ink | `#1B1B1B` |
| Ink 70% (footer links, labels) | `rgba(27,27,27,0.7)` |
| Progress track | `rgba(27,27,27,0.15)` |
| Grille dots | `#333333` |
| Headings | `"Poppins", "Avenir Next", -apple-system, "Segoe UI", sans-serif` |
| Body | `"Roboto", -apple-system, sans-serif` |
| Radius (pills) | `100px` |
| Radius (cards / panel) | `20px` / `24px` |

Fonts are referenced by stack only — nothing is downloaded.

## Responsive behaviour

- **Desktop (≥900px):** hero grid — copy left (~55%), speaker right bleeding off the edge; features and tiers in columns.
- **Mobile:** stacked order — header, eyebrow/title, full-width pledge pill, speaker, progress + 2×2 stats, features, tiers, actions, footer.
- Verified overflow-free at 320px, 390px, 768px and 1440px widths.

## Files

- `index.html` — markup (inline SVG data-URI favicon, dot-grid menu, decorative circles, social icons)
- `styles.css` — mobile-first styles
- `script.js` — pledge logic, count-up animation, persistence, share/bookmark (`node --check` clean)
- `images/speaker.svg` — speaker illustration used via `<img width="760" height="620">`
- `images/dots-pattern.svg` — decorative dot-grid pattern asset
