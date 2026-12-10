# Daily UI Challenge — Day 1: Sign In / Sign Up

A responsive Sign In / Sign Up UI built as Day 1 of the Daily UI Challenge — a React + Vite recreation of a supplied Figma signup design, with the original image assets and SVG icons included under `src/assets/`.

![Design reference](src/assets/original-design-reference.jpg)

*Design reference supplied with the project (`src/assets/original-design-reference.jpg`).*

## Features

- **Sign-up form** — first name, last name, email and password fields with accessible `aria-label`s and correct `autocomplete` attributes (`given-name`, `family-name`, `email`, `new-password`)
- **Client-side validation** — required-field checks and email-format validation, with an inline status message (`role="status"`)
- **Password visibility toggle** — show/hide password with Lucide `Eye` / `EyeOff` icons and a custom eye asset
- **Google sign-in button** — visual button that explains OAuth configuration is required (see Notes)
- **Responsive, artboard-scaled layout** — the design scales proportionally (`735 / 1158` aspect ratio, `clamp()` typography) with breakpoints at `520px` and `736px`
- **Textured geometric background** — layered background image + fine-grain texture overlay (`mix-blend-mode: multiply`)

## Tech stack

| Technology | Version |
|---|---|
| React | ^18.3.1 |
| Vite | ^6.1.0 |
| @vitejs/plugin-react | ^4.3.4 |
| Lucide React | ^0.468.0 |
| Styling | Plain CSS (`src/App.css`) + Inter from Google Fonts |

## Getting started

Prerequisites: [Node.js](https://nodejs.org/) 18+ and npm.

```bash
npm install
npm run dev
```

Vite will print a local address, usually `http://localhost:5173/`. Open it in your browser and keep the terminal running while viewing the page (stop with `Ctrl + C`).

**Windows one-click option:** double-click `run.bat` — it checks for Node.js, installs dependencies if needed, and starts the Vite development server.

## Build & preview

```bash
npm run build     # production build into dist/
npm run preview   # preview the production build locally
```

## Project structure

```
.
├── index.html
├── package.json
├── vite.config.js
├── run.bat                  # Windows one-click dev launcher
└── src/
    ├── main.jsx             # React root + StrictMode
    ├── App.jsx              # Signup form + validation logic
    ├── App.css              # Artboard layout, form styling, responsive rules
    └── assets/
        ├── google-logo.png
        ├── visibility-eye.svg
        ├── yellow-circular-accent.svg
        ├── fine-grain-texture.png
        ├── textured-geometric-background.png
        └── original-design-reference.jpg
```

## Notes

- **Demo only — no backend.** Submitting a valid form shows a readiness message; connecting a real authentication service is required to create accounts.
- **Google sign-in is a visual button only.** Real Google authentication requires OAuth credentials and an authentication backend.
- Privacy Policy, Terms of Service and "Log in here" are placeholder links until real pages/routes are added.
- No environment variables, API keys or credentials are used by this project.

## Figma design

[View Figma Design](https://www.figma.com/proto/8FZECJ6D4EHQxQzy5H6tQd/Untitled?node-id=28-3&starting-point-node-id=28%3A3&hide-ui=1) — the original Day 01 prototype this React + Vite recreation is based on.

## Daily UI Challenge

Day 1 of 100 — Sign In / Sign Up.
