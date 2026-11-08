# bg-clock

A backgammon clock that runs in the browser. Installable as a PWA, so it opens full-screen from your home screen like a native app — no app store involved.

**[ynui.github.io/bg-clock](https://ynui.github.io/bg-clock/)**

## Features

- **Per-player clocks** with a configurable move delay (0–30s)
- **Presets** — Blitz (2 min + 5s), Standard (5 min + 12s), Long (10 min + 15s) — or set each player's time independently
- **Game stats** — turn count and average time per turn, per player
- **Themes** — amber, blue, pink
- Fullscreen mode, screen wake lock, and settings saved locally

## Development

```sh
npm install
npm run dev      # dev server, exposed to the LAN
npm run build    # typecheck, then build to dist/
npm run lint
```

React 19 + TypeScript + Vite. Pushes to `main` deploy to GitHub Pages via
`.github/workflows/deploy.yml`.
