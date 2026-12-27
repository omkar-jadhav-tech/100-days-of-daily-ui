# Day 19 — Leaderboard

A faithful recreation and interactive expansion of the *Day 19 — Leaderboard* contest UI (`#556484`–`#5d6e90` gradient header, `#f9f9f9` surface, podium medals, and crisp tabular numerals), built as a fully working vanilla HTML5 / CSS3 / JavaScript app with no build step. Designed in the *Daily UI 013–027* Figma collection.

![Day 19 — Leaderboard preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 19 Desktop frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=13-3)
- [Day 19 Mobile frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=13-4)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-19-leaderboard/
- **Repository path:** `days/day-19-leaderboard/`

## Features

- Faithful contest hero banner (`WIN B20!`), live ticking countdown timer (`tabular-nums`), and sticky current-user standing card (`Madonna · Rank 356`).
- Interactive timeframe switching (**March 5 Token Balance**, **Yesterday**, **All Time**) dynamically updating podium ranks, token balances, and user standing.
- Clickable leaderboard rows expanding inline contestant breakdowns (streak, peak rank, daily delta, win rate) with accessible `aria-expanded` state.
- Overflow `⋮` menu with Sort toggle, Jump to My Rank, and Contest Rules modal, plus responsive desktop/mobile layouts.
- Local contestant avatar assets stored under `images/` (zero external image requests).
