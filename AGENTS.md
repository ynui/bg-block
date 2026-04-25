# AGENTS.md

## Developer Commands

```bash
npm run dev     # Start dev server (exposed to host)
npm run build   # Run typecheck then build: tsc -b && vite build
npm run lint    # ESLint check
npm run preview # Preview production build
```

**Order matters:** `npm run build` compiles with `tsc -b` first, then runs Vite build.

## Architecture

- Single-page React 19 + TypeScript + Vite app
- No test framework configured
- Settings persist in localStorage (`bkclock-settings` key)
- Entry point: `src/main.tsx` → `src/App.tsx`
- Core logic: `src/hooks/useClock.ts`

## Build Output

Production builds to `dist/` (GitHub Pages deployment via `.github/workflows/deploy.yml`).
Vite `base: './'` enables relative asset paths for static hosting.

## Linting

ESLint uses flat config (`eslint.config.js`). TypeScript ESLint v8 is configured.
No pre-commit hooks.

## Useful Notes

- Dev server binds to host (`--host` flag) for LAN access
- TypeScript ~6.0.2 (older major version - verify syntax compatibility)
- No test suite; run `npm run lint` and `npm run build` to verify changes