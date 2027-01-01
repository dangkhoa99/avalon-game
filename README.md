# Avalon

A social deduction party game for 5-10 players (English and Vietnamese) that runs in the browser and installs as a PWA. Built with Bun, React 19, TypeScript, Vite and Tailwind CSS.

Code rules: [agent/](./agent/README.md).

## Scripts

Needs Bun 1.5 or newer.

| Command                     | Purpose                                             |
| --------------------------- | --------------------------------------------------- |
| `bun install`               | Install dependencies                                |
| `bun dev`                   | Run locally                                         |
| `bun run build`             | Build to `dist/` (with service worker and manifest) |
| `bun run preview`           | Try the production build, including offline mode    |
| `bun run typecheck`         | Type check with `bun check`                         |
| `bun run lint` / `lint:fix` | Lint with `bun lint` (`.configs/linters/`)          |
| `bun run fmt` / `fmt:check` | Format with `bun fmt` (`.configs/formatters/`)      |
| `bun run test`              | Run all tests (`test:unit`, then `test:dom`)        |
| `bun run verify`            | Format, lint, types, tests and build; run it before a commit |
| `bun run pwa:icons`         | Regenerate PNG icons from `public/icon.svg`         |

## Branches and deploy

| Branch    | Use                                                             |
| --------- | --------------------------------------------------------------- |
| `develop` | Day-to-day work. Every push gets a Vercel **preview** deployment |
| `main`    | Production. Changes only through a PR from `develop`            |

`vercel.json` sets the Bun install, the build, the rewrite of every route to the app and the no-cache headers of the service worker. One-time setup on vercel.com: Add New Project, import this repository, keep the defaults, Production Branch `main`. The install is pinned to Bun 1.5.0 there, because older versions cannot read `bun.lock`.
