# ⚔️ TypeStar

A medieval-themed typing quest game built for kids learning to touch-type. Defeat enemies and bosses by typing words; earn stars; redeem stars for real cash rewards from a parent.

## Features

- **5 worlds × 10 levels = 50 levels** of progressively harder typing challenges
- **Boss battles** at the end of every world (5 unique bosses)
- **Virtual on-screen keyboard** with finger-color coding and per-key fingering labels (L1–L4 / R1–R4) so kids learn proper touch-typing technique
- **Star economy** designed to be fair, not inflated:
  - 1–3 ⭐ per regular level (based on accuracy + WPM target)
  - 3–5 ⭐ per boss (based on accuracy + damage taken)
  - +2 ⭐ daily login bonus
  - +1 to +5 ⭐ daily streak bonus
  - **160 ⭐** max from level mastery alone
- **Cash redemption milestones**: 50⭐ = $1 · 100⭐ = $2.50 · 250⭐ = $7
- **Anti-farm replay rules**: replays cap at 1 ⭐ and skip bonuses
- **LocalStorage persistence** — no account, no server, runs offline
- **52 unit tests** covering scoring, streaks, store, engine, boss logic

## Tech Stack

- Vite + React 18 + TypeScript (strict mode)
- Tailwind CSS v3
- Zustand (with persist middleware)
- React Router v6
- Vitest + React Testing Library

## Getting Started

```bash
npm install
npm run dev      # dev server on http://localhost:5174
npm run test:run # run tests
npm run build    # production build
```

## Project Layout

```
src/
  components/     # UI components (Keyboard, EnemyView, HealthBar, ...)
  data/           # Levels and word lists (tiers 1–5)
  game/           # Pure logic: scoring, streaks, engine, boss logic, game loop
  pages/          # Routed pages: Home, WorldSelect, LevelSelect, Play, Results, Shop
  store/          # Zustand store (persisted to localStorage)
docs/plans/       # Design and implementation plans
```

## For Parents

Justin earns stars by completing levels. Tap **Star Shop** from the world picker to redeem stars for cash at the milestones above. Use the **Reset all progress** link on the home page to wipe local progress (useful for testing).
