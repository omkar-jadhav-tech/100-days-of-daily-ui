# Day 42: To-Do List / Manager

A calm, focused to-do list and task manager in a single light theme — Things 3 clarity with Linear-style density. Projects, priorities, due dates, subtasks, live search and filters, all persisted locally.

## Approach
- **Things 3 + Linear Light Aesthetic**: Warm grey canvas (`#F5F5F7`) with white surfaces, ink `#1D1D1F`, secondary `#6E6E73`, Apple Blue `#0071E3`, and priority accents P1 `#FF3B30`, P2 `#FF9500`, P3 `#34C759`. Single light theme only — no dark toggle.
- **Zero-Dependency Vanilla Architecture**: Pure HTML5, modern CSS, and defensive Vanilla JavaScript (`script.js`) with zero external CDNs or runtime libraries. Icons are inline Lucide-style SVGs (`24×24`, `stroke-width: 1.8`, explicit `width`/`height`), built through DOM APIs only — never from untrusted markup strings.
- **Defensive Persistence**: Tasks persist in `localStorage` under `dailyui_day42_todo_v1`, sanitized on load. All date keys use the local timezone (`getFullYear`/`getMonth`/`getDate`), never UTC ISO-date slicing, so "Today" is correct in every timezone. Seeded tasks are anchored to dynamic local today/tomorrow/yesterday offsets and only created on first run.

## Features
- **Desktop Layout (≥1024px)**: Two-column sidebar (Today, Upcoming, Completed, plus Frontend / Client Sprint / Personal projects with live counts) beside the main workspace.
- **Mobile Layout**: Compact ≤56px header with add button, horizontally scrollable view/project pills, search, and priority filter pills — comfortable at 320px and 390px.
- **Daily Focus Header**: Animated SVG completion ring showing completed vs total for tasks due today or earlier (respecting search/priority filters), local date label (e.g. "Tuesday, December 30"), and live search.
- **Quick-Add Composer**: Frosted modal opened by any "Add Task" button or `Ctrl/Cmd + K`. Title (required, validated), project select, P1/P2/P3 segmented priority, due date defaulting to local today, and dynamic subtask inputs (Enter adds another).
- **Task Cards**: Spring-animated circular checkbox with strike-through and pulse on completion, 5-second Undo toast, project chip, priority badge, human due labels (Today / Tomorrow / Overdue · Dec 29 / Dec 30), expandable subtasks with their own checkboxes and a mini progress bar (`2/3`), 44px Up/Down reorder buttons, and delete with Undo. Completing all subtasks does not auto-complete the parent — completion stays manual.
- **Filters**: View (Today = due today or overdue and not completed; Upcoming = future; Completed; per-project) combined logically with priority pills (All/P1/P2/P3) and search text across titles, projects and subtasks.
- **Empty States & Accessibility**: Premium per-view empty states; `tabular-nums` counts, 44px touch targets, `overflow-x: hidden`, visible focus rings, ARIA checkboxes/progress, `aria-live` toasts, and `prefers-reduced-motion` support.

## Assets
- **Icons & Favicon**: Inline SVG icons and inline SVG data-URI favicon for zero external requests. No photography — the interface is purely typographic.
- **Typography**: Native system Apple/UI font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", ...`).

## Technical Validation
- **Storage Key**: `dailyui_day42_todo_v1`
- **JS Syntax Check**: `node --check script.js`
- **Zero Runtime CDNs**: Verified 100% self-contained.

## Links
- **Live Demo**: TBD
- **Figma Design**: [View in Figma](https://www.figma.com/design/Uvo1oWke2naqAcG1y3hrIv?node-id=84-2)
