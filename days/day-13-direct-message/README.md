# Day 13 — Direct Message

An Apple Light two-pane iMessage direct-message UI, built as a fully working vanilla HTML5 / CSS3 / JavaScript app with no build step. Designed in the *Daily UI 013–027* Figma collection.

![Day 13 — Direct Message preview](screenshots/preview.png)

## Figma design

- [Master collection — Daily UI 013–027](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv)
- [Day 13 frame in the collection](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=2-2)

## Live demo

- **GitHub Pages:** https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-13-direct-message/
- **Repository path:** `days/day-13-direct-message/`

## Design approach

A faithful Apple Light interpretation of a direct-message screen: a conversation list on the left and the active thread on the right, on the porcelain `#F5F5F7` canvas with the SF system type stack, hairline separators, and the familiar blue own-message bubbles. The conversation list, thread header, grouped bubbles, and composer all mirror the native iMessage layout, with one locally stored SVG photo card shared inline in the thread.

## Features

- **Two-pane Apple Light layout** — conversation list beside the active thread, collapsing cleanly on narrow screens.
- **4 conversations** — each with avatar, name, last-message preview, and timestamp.
- **Search** — filters the conversation list by name/message as you type.
- **Unread badges** — clear when a conversation is opened.
- **Grouped bubbles** — consecutive messages from the same sender are grouped with tightened spacing.
- **Photo card** — an inline shared photo (`images/shared-photo.svg`) rendered inside the thread.
- **Typing indicator** — shown while the other side is "replying".
- **Composer** — type and press Enter (or Send) to post a message.
- **Contextual auto-reply** — the other side replies in context after a short typing delay.
- **Persistence** — message state is saved in `localStorage` (`dailyui-day13-messages-v1`).

## Tech

Vanilla HTML5, CSS3, and JavaScript — no frameworks, no build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic markup for the conversation list, thread, and composer |
| `styles.css` | Apple Light design tokens, two-pane layout, bubbles, and animations |
| `script.js` | Conversations, search, unread badges, composer, auto-replies, and persistence |
| `images/shared-photo.svg` | Locally stored photo card shared in the thread |
| `screenshots/preview.png` | Verified desktop screenshot |

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8000
# open http://localhost:8000/days/day-13-direct-message/
```
