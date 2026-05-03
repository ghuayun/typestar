# TypeStar Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a medieval-themed React typing game with a milestone-based star reward system, playable in the browser with progress saved to LocalStorage.

**Architecture:** Single-page React app using Vite. Game loop runs via `requestAnimationFrame` in a custom hook. State managed with Zustand (small, simple, persists to LocalStorage). Word lists are static JSON. Routing via React Router. Tests via Vitest + React Testing Library.

**Tech Stack:** React 18, TypeScript, Vite, Zustand, React Router, Vitest, React Testing Library, Tailwind CSS.

**Reference:** See `docs/plans/2026-05-02-typestar-design.md` for full design specification.

---

## Phase 0: Project Bootstrap

### Task 0.1: Initialize Vite + React + TypeScript project

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`

**Step 1:** Initialize the project

```bash
cd /Users/hugeng/src/typestar
npm create vite@latest . -- --template react-ts
```

When prompted "Current directory is not empty", select "Ignore files and continue".

**Step 2:** Install dependencies

```bash
npm install
npm install zustand react-router-dom
npm install -D tailwindcss postcss autoprefixer vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @vitest/ui
```

**Step 3:** Initialize Tailwind

```bash
npx tailwindcss init -p
```

Edit `tailwind.config.js`:

```js
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

Replace `src/index.css` contents with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**Step 4:** Configure Vitest in `vite.config.ts`:

```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
```

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom'
```

Add to `package.json` scripts:

```json
"test": "vitest",
"test:run": "vitest run"
```

**Step 5:** Verify dev server runs

Run: `npm run dev`
Expected: Vite dev server starts on http://localhost:5173 without errors. Stop with Ctrl+C.

**Step 6:** Initialize git and commit

```bash
git init
git add -A
git commit -m "chore: bootstrap vite react ts project with tailwind and vitest

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

## Phase 1: Core Data & Word Lists

### Task 1.1: Word list data files

**Files:**
- Create: `src/data/words/tier1.json` (3-4 letter words, World 1)
- Create: `src/data/words/tier2.json` (4-5 letter words, World 2)
- Create: `src/data/words/tier3.json` (5-6 letter words + short phrases, World 3)
- Create: `src/data/words/tier4.json` (sentences, World 4)
- Create: `src/data/words/tier5.json` (paragraphs, World 5)
- Create: `src/data/words/index.ts`

**Step 1:** Create tier1.json with at least 50 simple words

```json
["cat", "dog", "run", "jump", "tree", "fire", "cake", "rock", "moon", "star", "sun", "rain", "wind", "fish", "bird", "frog", "wolf", "fox", "ant", "bee", "owl", "leaf", "stem", "rose", "milk", "soup", "ham", "egg", "rice", "corn", "rope", "key", "map", "ball", "toy", "book", "song", "game", "lamp", "bell", "fork", "cup", "pan", "hat", "shoe", "boot", "ring", "gem", "gold", "iron"]
```

**Step 2:** Create tier2.json (4-5 letter words, medieval-themed)

```json
["sword", "magic", "brave", "shield", "knight", "armor", "tower", "castle", "horse", "arrow", "spear", "crown", "queen", "king", "lord", "lady", "dwarf", "elf", "troll", "ogre", "river", "stone", "field", "grass", "cloud", "smoke", "flame", "frost", "torch", "boots", "cloak", "ruby", "pearl", "gold", "coin", "scroll", "flag", "bell", "drum", "pipe", "boat", "ship", "sail", "anchor", "bridge", "gate", "door", "lock", "chest", "rope"]
```

**Step 3:** Create tier3.json (5-6 letter words and short phrases)

```json
["dragon", "wizard", "hunter", "battle", "victory", "courage", "thunder", "shadow", "valley", "forest", "ancient", "treasure", "warrior", "phoenix", "griffin", "mystic", "silent", "frozen", "dragon fire", "dark knight", "magic spell", "lost sword", "old castle", "deep cave", "tall tower", "wise king", "brave hero", "iron gate", "stone wall", "silver ring", "golden crown", "secret path", "sharp arrow", "white horse", "black wolf", "red flag", "green field", "blue river", "wild storm", "cold winter"]
```

**Step 4:** Create tier4.json (full sentences)

```json
[
  "The knight rides through the dark forest.",
  "A dragon sleeps deep inside the cave.",
  "The wizard cast a powerful spell.",
  "Brave warriors gather at the castle gate.",
  "The treasure was hidden under the old stone bridge.",
  "Silver swords gleamed in the morning sun.",
  "The young squire learned to ride the white horse.",
  "Deep in the valley a river flowed swiftly.",
  "The queen wore a crown of pure gold.",
  "Three knights stood guard at the tower.",
  "A mysterious map showed the path to the lost city.",
  "The phoenix rose from the ashes of the fire.",
  "Thunder echoed across the mountain peaks.",
  "The hunter tracked the wolf through fresh snow.",
  "Magic flowed through the ancient runes."
]
```

**Step 5:** Create tier5.json (paragraphs)

```json
[
  "The young knight stood at the edge of the dark forest. His sword was sharp and his shield was strong, but his heart was beating fast. Somewhere in those shadows, a dragon waited.",
  "Long ago, in a kingdom by the sea, there lived a wise king. He ruled justly and his people were happy. But one day, a shadow fell upon the land, and the king called for the bravest warriors.",
  "The wizard climbed the tall tower step by step. At the top, an ancient book lay open on a stone table. The pages glowed with strange light, and the words seemed to shift before his eyes."
]
```

**Step 6:** Create `src/data/words/index.ts`:

```ts
import tier1 from './tier1.json'
import tier2 from './tier2.json'
import tier3 from './tier3.json'
import tier4 from './tier4.json'
import tier5 from './tier5.json'

export type Tier = 1 | 2 | 3 | 4 | 5

const tiers: Record<Tier, string[]> = {
  1: tier1, 2: tier2, 3: tier3, 4: tier4, 5: tier5,
}

export function getWordsForTier(tier: Tier): string[] {
  return tiers[tier]
}

export function getRandomWord(tier: Tier): string {
  const words = tiers[tier]
  return words[Math.floor(Math.random() * words.length)]
}
```

Configure `tsconfig.json` to allow JSON imports (add `"resolveJsonModule": true` if not already present).

**Step 7:** Commit

```bash
git add -A && git commit -m "feat: add tiered word lists for 5 worlds

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

### Task 1.2: Level configuration

**Files:**
- Create: `src/data/levels.ts`
- Test: `src/data/levels.test.ts`

**Step 1:** Write the failing test

```ts
import { describe, it, expect } from 'vitest'
import { LEVELS, getLevelById, isBossLevel } from './levels'

describe('levels', () => {
  it('has exactly 50 levels', () => {
    expect(LEVELS.length).toBe(50)
  })

  it('each world has 10 levels', () => {
    for (let world = 1; world <= 5; world++) {
      const worldLevels = LEVELS.filter(l => l.world === world)
      expect(worldLevels.length).toBe(10)
    }
  })

  it('every 10th level is a boss', () => {
    expect(isBossLevel('1-10')).toBe(true)
    expect(isBossLevel('5-10')).toBe(true)
    expect(isBossLevel('1-5')).toBe(false)
  })

  it('boss levels have boss metadata', () => {
    const boss = getLevelById('1-10')
    expect(boss?.boss).toBeDefined()
    expect(boss?.boss?.name).toBe('The Wolf')
  })
})
```

**Step 2:** Run test, expect fail

Run: `npm run test:run -- levels`
Expected: Module not found error.

**Step 3:** Implement `src/data/levels.ts`

```ts
import type { Tier } from './words'

export interface Level {
  id: string
  world: number
  number: number
  tier: Tier
  enemyCount: number
  spawnIntervalMs: number
  speedTargetWpm: number
  boss?: { name: string; phases: number; hp: number }
}

const BOSSES = [
  { name: 'The Wolf', phases: 2, hp: 6 },
  { name: 'The Troll', phases: 3, hp: 9 },
  { name: 'The Griffin', phases: 3, hp: 12 },
  { name: 'The Sorcerer', phases: 3, hp: 15 },
  { name: 'The Dragon King', phases: 4, hp: 20 },
]

function buildLevels(): Level[] {
  const levels: Level[] = []
  for (let w = 1; w <= 5; w++) {
    for (let n = 1; n <= 10; n++) {
      const isBoss = n === 10
      levels.push({
        id: `${w}-${n}`,
        world: w,
        number: n,
        tier: w as Tier,
        enemyCount: isBoss ? 0 : 5 + n,
        spawnIntervalMs: Math.max(1500, 4000 - w * 400 - n * 100),
        speedTargetWpm: 10 + w * 5 + Math.floor(n / 2),
        ...(isBoss ? { boss: BOSSES[w - 1] } : {}),
      })
    }
  }
  return levels
}

export const LEVELS: Level[] = buildLevels()

export function getLevelById(id: string): Level | undefined {
  return LEVELS.find(l => l.id === id)
}

export function isBossLevel(id: string): boolean {
  return getLevelById(id)?.boss !== undefined
}
```

**Step 4:** Run tests, expect pass

Run: `npm run test:run -- levels`
Expected: 4 tests pass.

**Step 5:** Commit

```bash
git add -A && git commit -m "feat: define 50 levels across 5 worlds with boss configs

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

## Phase 2: Scoring & Star System

### Task 2.1: Accuracy and star calculation

**Files:**
- Create: `src/game/scoring.ts`
- Test: `src/game/scoring.test.ts`

**Step 1:** Write failing tests

```ts
import { describe, it, expect } from 'vitest'
import { calculateAccuracy, calculateLevelStars, calculateBossStars } from './scoring'

describe('calculateAccuracy', () => {
  it('returns 100 for perfect typing', () => {
    expect(calculateAccuracy(50, 0)).toBe(100)
  })
  it('returns 0 for no characters typed', () => {
    expect(calculateAccuracy(0, 0)).toBe(0)
  })
  it('penalizes mistakes', () => {
    expect(calculateAccuracy(80, 20)).toBe(80)
  })
})

describe('calculateLevelStars', () => {
  it('1 star for completion under 80% accuracy', () => {
    expect(calculateLevelStars({ accuracy: 70, wpm: 20, targetWpm: 15, isReplay: false })).toBe(1)
  })
  it('2 stars for accuracy >= 80% but speed below target', () => {
    expect(calculateLevelStars({ accuracy: 85, wpm: 10, targetWpm: 15, isReplay: false })).toBe(2)
  })
  it('3 stars for >= 90% and speed met', () => {
    expect(calculateLevelStars({ accuracy: 92, wpm: 16, targetWpm: 15, isReplay: false })).toBe(3)
  })
  it('replay caps at 1 star', () => {
    expect(calculateLevelStars({ accuracy: 100, wpm: 30, targetWpm: 15, isReplay: true })).toBe(1)
  })
})

describe('calculateBossStars', () => {
  it('3 stars for defeating boss', () => {
    expect(calculateBossStars({ accuracy: 70, damageTaken: 3, isReplay: false })).toBe(3)
  })
  it('4 stars for accuracy > 85%', () => {
    expect(calculateBossStars({ accuracy: 88, damageTaken: 2, isReplay: false })).toBe(4)
  })
  it('5 stars for accuracy > 95% and no damage', () => {
    expect(calculateBossStars({ accuracy: 96, damageTaken: 0, isReplay: false })).toBe(5)
  })
  it('replay caps at 1', () => {
    expect(calculateBossStars({ accuracy: 100, damageTaken: 0, isReplay: true })).toBe(1)
  })
})
```

**Step 2:** Run tests, expect fail.

Run: `npm run test:run -- scoring`

**Step 3:** Implement `src/game/scoring.ts`

```ts
export function calculateAccuracy(correctChars: number, mistakes: number): number {
  const total = correctChars + mistakes
  if (total === 0) return 0
  return Math.round((correctChars / total) * 100)
}

export interface LevelResult {
  accuracy: number
  wpm: number
  targetWpm: number
  isReplay: boolean
}

export function calculateLevelStars(r: LevelResult): number {
  if (r.isReplay) return 1
  if (r.accuracy >= 90 && r.wpm >= r.targetWpm) return 3
  if (r.accuracy >= 80) return 2
  return 1
}

export interface BossResult {
  accuracy: number
  damageTaken: number
  isReplay: boolean
}

export function calculateBossStars(r: BossResult): number {
  if (r.isReplay) return 1
  if (r.accuracy >= 95 && r.damageTaken === 0) return 5
  if (r.accuracy >= 85) return 4
  return 3
}
```

**Step 4:** Run tests, expect pass.

**Step 5:** Commit

```bash
git add -A && git commit -m "feat: add accuracy and star scoring logic

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

### Task 2.2: Streak and daily bonus logic

**Files:**
- Create: `src/game/streaks.ts`
- Test: `src/game/streaks.test.ts`

**Step 1:** Write failing tests

```ts
import { describe, it, expect } from 'vitest'
import { updateStreak, calculateDailyBonus, calculateStreakBonus } from './streaks'

describe('updateStreak', () => {
  it('starts at 1 if never played', () => {
    expect(updateStreak(undefined, '2026-05-02')).toEqual({ currentStreak: 1, lastPlayedDate: '2026-05-02' })
  })
  it('increments on consecutive day', () => {
    expect(updateStreak({ currentStreak: 3, lastPlayedDate: '2026-05-01' }, '2026-05-02'))
      .toEqual({ currentStreak: 4, lastPlayedDate: '2026-05-02' })
  })
  it('keeps same streak if same day', () => {
    expect(updateStreak({ currentStreak: 3, lastPlayedDate: '2026-05-02' }, '2026-05-02'))
      .toEqual({ currentStreak: 3, lastPlayedDate: '2026-05-02' })
  })
  it('resets to 1 if a day was skipped', () => {
    expect(updateStreak({ currentStreak: 5, lastPlayedDate: '2026-04-30' }, '2026-05-02'))
      .toEqual({ currentStreak: 1, lastPlayedDate: '2026-05-02' })
  })
})

describe('calculateDailyBonus', () => {
  it('returns 0 below 3 levels', () => {
    expect(calculateDailyBonus(2)).toBe(0)
  })
  it('returns 2 at 3 levels', () => {
    expect(calculateDailyBonus(3)).toBe(2)
  })
  it('still 2 at higher counts (no compounding)', () => {
    expect(calculateDailyBonus(10)).toBe(2)
  })
})

describe('calculateStreakBonus', () => {
  it('caps at 5', () => {
    expect(calculateStreakBonus(10)).toBe(5)
  })
  it('returns the streak value below cap', () => {
    expect(calculateStreakBonus(3)).toBe(3)
  })
  it('returns 0 if streak is 0', () => {
    expect(calculateStreakBonus(0)).toBe(0)
  })
})
```

**Step 2:** Run, expect fail.

**Step 3:** Implement `src/game/streaks.ts`

```ts
export interface StreakState {
  currentStreak: number
  lastPlayedDate: string
}

function daysBetween(a: string, b: string): number {
  const ms = new Date(b).getTime() - new Date(a).getTime()
  return Math.round(ms / 86400000)
}

export function updateStreak(prev: StreakState | undefined, today: string): StreakState {
  if (!prev) return { currentStreak: 1, lastPlayedDate: today }
  const diff = daysBetween(prev.lastPlayedDate, today)
  if (diff === 0) return prev
  if (diff === 1) return { currentStreak: prev.currentStreak + 1, lastPlayedDate: today }
  return { currentStreak: 1, lastPlayedDate: today }
}

export function calculateDailyBonus(levelsCompletedToday: number): number {
  return levelsCompletedToday >= 3 ? 2 : 0
}

export function calculateStreakBonus(currentStreak: number): number {
  return Math.min(currentStreak, 5)
}
```

**Step 4:** Run, expect pass.

**Step 5:** Commit

```bash
git add -A && git commit -m "feat: add streak and daily bonus logic

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

## Phase 3: State Store (Zustand + LocalStorage)

### Task 3.1: Game state store

**Files:**
- Create: `src/store/gameStore.ts`
- Test: `src/store/gameStore.test.ts`

**Step 1:** Write failing tests

```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from './gameStore'

describe('gameStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useGameStore.getState().reset()
  })

  it('starts with 0 stars', () => {
    expect(useGameStore.getState().stars).toBe(0)
  })

  it('records level completion and adds stars', () => {
    useGameStore.getState().completeLevel('1-1', { stars: 3, accuracy: 95 })
    expect(useGameStore.getState().stars).toBe(3)
    expect(useGameStore.getState().completedLevels['1-1'].stars).toBe(3)
  })

  it('replay only updates best score, awards 1 star', () => {
    useGameStore.getState().completeLevel('1-1', { stars: 3, accuracy: 95 })
    useGameStore.getState().completeLevel('1-1', { stars: 1, accuracy: 60 })
    expect(useGameStore.getState().stars).toBe(4)
    expect(useGameStore.getState().completedLevels['1-1'].stars).toBe(3)
  })

  it('redeems stars and records history', () => {
    useGameStore.setState({ stars: 100 })
    useGameStore.getState().redeemStars(50, 1.0)
    expect(useGameStore.getState().stars).toBe(50)
    expect(useGameStore.getState().redemptions.length).toBe(1)
    expect(useGameStore.getState().redemptions[0].cashValue).toBe(1.0)
  })

  it('rejects redemption if insufficient stars', () => {
    useGameStore.setState({ stars: 30 })
    const result = useGameStore.getState().redeemStars(50, 1.0)
    expect(result).toBe(false)
    expect(useGameStore.getState().stars).toBe(30)
  })
})
```

**Step 2:** Run, expect fail.

**Step 3:** Implement `src/store/gameStore.ts`

```ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CompletedLevel {
  stars: number
  accuracy: number
  completedAt: string
}

interface Redemption {
  date: string
  starsSpent: number
  cashValue: number
}

interface GameState {
  stars: number
  totalStarsEarned: number
  completedLevels: Record<string, CompletedLevel>
  redemptions: Redemption[]
  streak: { currentStreak: number; lastPlayedDate: string } | undefined
  levelsCompletedToday: { date: string; count: number }

  completeLevel: (levelId: string, result: { stars: number; accuracy: number }) => void
  redeemStars: (stars: number, cashValue: number) => boolean
  reset: () => void
}

const initial = {
  stars: 0,
  totalStarsEarned: 0,
  completedLevels: {},
  redemptions: [],
  streak: undefined,
  levelsCompletedToday: { date: '', count: 0 },
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...initial,
      completeLevel: (levelId, result) => {
        const existing = get().completedLevels[levelId]
        const isReplay = !!existing
        const starsToAdd = isReplay ? Math.min(result.stars, 1) : result.stars
        const newBest = !existing || result.stars > existing.stars
          ? { stars: result.stars, accuracy: result.accuracy, completedAt: new Date().toISOString() }
          : existing
        set({
          stars: get().stars + starsToAdd,
          totalStarsEarned: get().totalStarsEarned + starsToAdd,
          completedLevels: { ...get().completedLevels, [levelId]: newBest },
        })
      },
      redeemStars: (stars, cashValue) => {
        if (get().stars < stars) return false
        set({
          stars: get().stars - stars,
          redemptions: [...get().redemptions, { date: new Date().toISOString(), starsSpent: stars, cashValue }],
        })
        return true
      },
      reset: () => set(initial),
    }),
    { name: 'typestar-game-state' }
  )
)
```

**Step 4:** Run, expect pass.

**Step 5:** Commit

```bash
git add -A && git commit -m "feat: add zustand game store with localstorage persistence

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

## Phase 4: Game Engine (Core Loop)

### Task 4.1: Enemy spawn and movement engine

**Files:**
- Create: `src/game/engine.ts`
- Test: `src/game/engine.test.ts`

**Step 1:** Write failing tests

```ts
import { describe, it, expect } from 'vitest'
import { createEnemy, advanceEnemies, hitEnemy } from './engine'

describe('engine', () => {
  it('createEnemy assigns word and starting position', () => {
    const e = createEnemy('id1', 'sword', 100)
    expect(e.word).toBe('sword')
    expect(e.x).toBe(100)
    expect(e.alive).toBe(true)
  })

  it('advanceEnemies moves them left over time', () => {
    const e = createEnemy('id1', 'sword', 100)
    const moved = advanceEnemies([e], 1000, 20) // 20 px/sec for 1 sec
    expect(moved[0].x).toBe(80)
  })

  it('hitEnemy marks matching enemy dead and returns true', () => {
    const e = createEnemy('id1', 'sword', 100)
    const { enemies, hit } = hitEnemy([e], 'sword')
    expect(hit).toBe(true)
    expect(enemies[0].alive).toBe(false)
  })

  it('hitEnemy on non-match returns false', () => {
    const e = createEnemy('id1', 'sword', 100)
    const { hit } = hitEnemy([e], 'shield')
    expect(hit).toBe(false)
  })

  it('hitEnemy only kills the leftmost matching alive enemy', () => {
    const e1 = createEnemy('a', 'sword', 50)
    const e2 = createEnemy('b', 'sword', 100)
    const { enemies } = hitEnemy([e1, e2], 'sword')
    expect(enemies.find(e => e.id === 'a')?.alive).toBe(false)
    expect(enemies.find(e => e.id === 'b')?.alive).toBe(true)
  })
})
```

**Step 2:** Run, expect fail.

**Step 3:** Implement `src/game/engine.ts`

```ts
export interface Enemy {
  id: string
  word: string
  x: number
  alive: boolean
}

export function createEnemy(id: string, word: string, x: number): Enemy {
  return { id, word, x, alive: true }
}

export function advanceEnemies(enemies: Enemy[], deltaMs: number, speedPxPerSec: number): Enemy[] {
  const dx = (speedPxPerSec * deltaMs) / 1000
  return enemies.map(e => e.alive ? { ...e, x: e.x - dx } : e)
}

export function hitEnemy(enemies: Enemy[], typed: string): { enemies: Enemy[]; hit: boolean } {
  const target = enemies
    .filter(e => e.alive && e.word === typed)
    .sort((a, b) => a.x - b.x)[0]
  if (!target) return { enemies, hit: false }
  return {
    enemies: enemies.map(e => e.id === target.id ? { ...e, alive: false } : e),
    hit: true,
  }
}
```

**Step 4:** Run, expect pass.

**Step 5:** Commit

```bash
git add -A && git commit -m "feat: add enemy spawn, advance and hit logic

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

### Task 4.2: Game loop hook

**Files:**
- Create: `src/game/useGameLoop.ts`
- Test: `src/game/useGameLoop.test.ts`

**Step 1:** Write failing test

```ts
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGameLoop } from './useGameLoop'

describe('useGameLoop', () => {
  it('calls tick on each animation frame', async () => {
    const tick = vi.fn()
    let raf: FrameRequestCallback | null = null
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { raf = cb; return 1 })
    vi.stubGlobal('cancelAnimationFrame', () => {})

    renderHook(() => useGameLoop(tick, true))
    act(() => { raf!(16) })
    act(() => { raf!(32) })

    expect(tick).toHaveBeenCalledTimes(2)
    vi.unstubAllGlobals()
  })

  it('does not tick when paused', () => {
    const tick = vi.fn()
    vi.stubGlobal('requestAnimationFrame', () => 0)
    renderHook(() => useGameLoop(tick, false))
    expect(tick).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
```

**Step 2:** Run, expect fail.

**Step 3:** Implement `src/game/useGameLoop.ts`

```ts
import { useEffect, useRef } from 'react'

export function useGameLoop(tick: (deltaMs: number) => void, running: boolean) {
  const lastRef = useRef<number | null>(null)
  const tickRef = useRef(tick)
  tickRef.current = tick

  useEffect(() => {
    if (!running) {
      lastRef.current = null
      return
    }
    let rafId = 0
    const loop = (time: number) => {
      const last = lastRef.current
      const delta = last == null ? 0 : time - last
      lastRef.current = time
      tickRef.current(delta)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [running])
}
```

**Step 4:** Run, expect pass.

**Step 5:** Commit

```bash
git add -A && git commit -m "feat: add useGameLoop hook driven by requestAnimationFrame

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

## Phase 5: UI — Routing and Pages

### Task 5.1: App shell with routing

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`
- Create: `src/pages/Home.tsx`
- Create: `src/pages/WorldSelect.tsx`
- Create: `src/pages/LevelSelect.tsx`
- Create: `src/pages/Play.tsx` (stub)
- Create: `src/pages/Results.tsx` (stub)
- Create: `src/pages/StarShop.tsx` (stub)

**Step 1:** Wire up `src/main.tsx`

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
```

**Step 2:** Replace `src/App.tsx`

```tsx
import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import WorldSelect from './pages/WorldSelect'
import LevelSelect from './pages/LevelSelect'
import Play from './pages/Play'
import Results from './pages/Results'
import StarShop from './pages/StarShop'
import { useGameStore } from './store/gameStore'

export default function App() {
  const stars = useGameStore(s => s.stars)
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 to-amber-700 text-amber-50">
      <nav className="flex justify-between items-center p-4 border-b border-amber-600">
        <Link to="/" className="text-2xl font-bold">⚔️ TypeStar</Link>
        <Link to="/shop" className="text-xl">⭐ {stars}</Link>
      </nav>
      <main className="p-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/worlds" element={<WorldSelect />} />
          <Route path="/world/:worldId" element={<LevelSelect />} />
          <Route path="/play/:levelId" element={<Play />} />
          <Route path="/results/:levelId" element={<Results />} />
          <Route path="/shop" element={<StarShop />} />
        </Routes>
      </main>
    </div>
  )
}
```

**Step 3:** Create stub pages. Each follows this pattern, e.g. `src/pages/Home.tsx`:

```tsx
import { Link } from 'react-router-dom'
export default function Home() {
  return (
    <div className="text-center space-y-6 mt-12">
      <h1 className="text-5xl font-bold">⚔️ TypeStar</h1>
      <p className="text-xl">A typing quest for brave knights!</p>
      <Link to="/worlds" className="inline-block bg-amber-500 text-amber-950 px-8 py-3 rounded-lg text-xl font-bold hover:bg-amber-400">
        Start Quest
      </Link>
    </div>
  )
}
```

`src/pages/WorldSelect.tsx`:

```tsx
import { Link } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'

const WORLDS = [
  { id: 1, name: 'Village Training', emoji: '🏘️' },
  { id: 2, name: 'Dark Forest', emoji: '🌲' },
  { id: 3, name: 'Mountain Pass', emoji: '⛰️' },
  { id: 4, name: 'Shadow Castle', emoji: '🏰' },
  { id: 5, name: "Dragon's Lair", emoji: '🐉' },
]

export default function WorldSelect() {
  const completed = useGameStore(s => s.completedLevels)
  function isUnlocked(worldId: number): boolean {
    if (worldId === 1) return true
    return !!completed[`${worldId - 1}-10`]
  }
  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold">Choose Your World</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {WORLDS.map(w => {
          const unlocked = isUnlocked(w.id)
          return unlocked ? (
            <Link key={w.id} to={`/world/${w.id}`} className="bg-amber-800 hover:bg-amber-700 p-6 rounded-lg text-center">
              <div className="text-5xl">{w.emoji}</div>
              <div className="mt-2 font-bold">World {w.id}</div>
              <div>{w.name}</div>
            </Link>
          ) : (
            <div key={w.id} className="bg-amber-950 opacity-50 p-6 rounded-lg text-center">
              <div className="text-5xl">🔒</div>
              <div className="mt-2 font-bold">World {w.id}</div>
              <div>{w.name}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

`src/pages/LevelSelect.tsx`:

```tsx
import { Link, useParams } from 'react-router-dom'
import { LEVELS } from '../data/levels'
import { useGameStore } from '../store/gameStore'

export default function LevelSelect() {
  const { worldId } = useParams()
  const w = Number(worldId)
  const levels = LEVELS.filter(l => l.world === w)
  const completed = useGameStore(s => s.completedLevels)

  function isUnlocked(idx: number): boolean {
    if (idx === 0) return true
    const prev = levels[idx - 1]
    return !!completed[prev.id]
  }

  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold">World {w}</h2>
      <div className="grid grid-cols-5 gap-3">
        {levels.map((l, i) => {
          const done = completed[l.id]
          const unlocked = isUnlocked(i)
          const className = `p-4 rounded-lg text-center ${unlocked ? 'bg-amber-800 hover:bg-amber-700' : 'bg-amber-950 opacity-50'}`
          const content = (
            <>
              <div className="text-2xl">{l.boss ? '🐉' : '⚔️'}</div>
              <div className="font-bold">Lvl {l.number}</div>
              <div className="text-yellow-300 text-sm">{done ? '⭐'.repeat(done.stars) : ''}</div>
            </>
          )
          return unlocked
            ? <Link key={l.id} to={`/play/${l.id}`} className={className}>{content}</Link>
            : <div key={l.id} className={className}>{content}</div>
        })}
      </div>
    </div>
  )
}
```

For `Play.tsx`, `Results.tsx`, `StarShop.tsx`, create simple stub versions that render `<div>TODO: levelId={id}</div>` for now. They will be filled in later tasks.

**Step 4:** Verify build and dev server works

Run: `npm run build && npm run dev`
Expected: Build succeeds, dev server shows the home page with "Start Quest" button. Click through to world select and level select.

**Step 5:** Commit

```bash
git add -A && git commit -m "feat: app shell with routing, home, world select, level select

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

### Task 5.2: Play page (regular level)

**Files:**
- Modify: `src/pages/Play.tsx`
- Create: `src/components/EnemyView.tsx`
- Create: `src/components/HealthBar.tsx`

**Step 1:** Implement `src/components/HealthBar.tsx`

```tsx
export default function HealthBar({ current, max }: { current: number; max: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className="text-2xl">{i < current ? '❤️' : '🖤'}</span>
      ))}
    </div>
  )
}
```

**Step 2:** Implement `src/components/EnemyView.tsx`

```tsx
import type { Enemy } from '../game/engine'

export default function EnemyView({ enemy, currentInput }: { enemy: Enemy; currentInput: string }) {
  if (!enemy.alive) return null
  const matched = enemy.word.startsWith(currentInput) ? currentInput : ''
  const rest = enemy.word.slice(matched.length)
  return (
    <div className="absolute" style={{ left: `${enemy.x}px`, top: '50%', transform: 'translateY(-50%)' }}>
      <div className="text-4xl">👹</div>
      <div className="bg-amber-950 px-2 py-1 rounded mt-1 text-center">
        <span className="text-green-400 font-mono">{matched}</span>
        <span className="font-mono">{rest}</span>
      </div>
    </div>
  )
}
```

**Step 3:** Implement `src/pages/Play.tsx` (regular levels; boss handling stubbed for now)

```tsx
import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getLevelById } from '../data/levels'
import { getRandomWord } from '../data/words'
import { type Enemy, advanceEnemies, createEnemy, hitEnemy } from '../game/engine'
import { useGameLoop } from '../game/useGameLoop'
import { calculateAccuracy } from '../game/scoring'
import EnemyView from '../components/EnemyView'
import HealthBar from '../components/HealthBar'

const ARENA_WIDTH = 800
const KNIGHT_X = 50
const ENEMY_SPEED = 30 // px/sec

export default function Play() {
  const { levelId } = useParams()
  const navigate = useNavigate()
  const level = getLevelById(levelId!)
  const [enemies, setEnemies] = useState<Enemy[]>([])
  const [hp, setHp] = useState(3)
  const [input, setInput] = useState('')
  const [spawned, setSpawned] = useState(0)
  const [defeated, setDefeated] = useState(0)
  const [correctChars, setCorrectChars] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [startTime] = useState(() => Date.now())
  const spawnTimerRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  const tick = useCallback((delta: number) => {
    if (!level) return
    spawnTimerRef.current += delta
    setEnemies(prev => {
      let next = advanceEnemies(prev, delta, ENEMY_SPEED)
      // collision (enemy reaches knight)
      const hit = next.find(e => e.alive && e.x <= KNIGHT_X)
      if (hit) {
        next = next.map(e => e.id === hit.id ? { ...e, alive: false } : e)
        setHp(h => h - 1)
      }
      return next
    })
    if (spawnTimerRef.current >= level.spawnIntervalMs && spawned < level.enemyCount) {
      spawnTimerRef.current = 0
      setSpawned(s => s + 1)
      setEnemies(prev => [...prev, createEnemy(`e-${spawned}`, getRandomWord(level.tier), ARENA_WIDTH)])
    }
  }, [level, spawned])

  const running = hp > 0 && (spawned < (level?.enemyCount ?? 0) || enemies.some(e => e.alive))
  useGameLoop(tick, running)

  // End-of-level handling
  useEffect(() => {
    if (running || !level) return
    const timeMs = Date.now() - startTime
    const wpm = Math.round((correctChars / 5) / (timeMs / 60000))
    const accuracy = calculateAccuracy(correctChars, mistakes)
    const won = hp > 0 && defeated >= level.enemyCount
    navigate(`/results/${level.id}`, {
      state: { won, accuracy, wpm, targetWpm: level.speedTargetWpm, isBoss: false, damageTaken: 3 - hp },
    })
  }, [running, level, hp, defeated, correctChars, mistakes, startTime, navigate])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    const typed = input.trim()
    if (!typed) return
    setEnemies(prev => {
      const { enemies: next, hit } = hitEnemy(prev, typed)
      if (hit) {
        setDefeated(d => d + 1)
        setCorrectChars(c => c + typed.length)
      } else {
        setMistakes(m => m + typed.length)
      }
      return next
    })
    setInput('')
  }

  if (!level) return <div>Level not found</div>

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <div>Level {level.id}</div>
        <HealthBar current={hp} max={3} />
        <div>{defeated}/{level.enemyCount} defeated</div>
      </div>
      <div className="relative bg-amber-950/50 rounded-lg" style={{ height: 200, width: ARENA_WIDTH }}>
        <div className="absolute" style={{ left: KNIGHT_X, top: '50%', transform: 'translateY(-50%)' }}>
          <span className="text-5xl">🛡️</span>
        </div>
        {enemies.map(e => <EnemyView key={e.id} enemy={e} currentInput={input} />)}
      </div>
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="w-full p-3 text-2xl font-mono rounded bg-amber-50 text-amber-950"
        placeholder="type the word and press space or enter"
      />
    </div>
  )
}
```

**Step 4:** Verify in browser

Run: `npm run dev`. Click through Home → Worlds → World 1 → Level 1. Type words and press space. Confirm enemies disappear, HP decreases when they reach the knight, and you're navigated to results when level ends.

**Step 5:** Commit

```bash
git add -A && git commit -m "feat: implement regular level gameplay with enemy waves

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

### Task 5.3: Results page (with star awards)

**Files:**
- Modify: `src/pages/Results.tsx`

**Step 1:** Implement Results page

```tsx
import { Link, useLocation, useParams, Navigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { calculateLevelStars, calculateBossStars } from '../game/scoring'
import { calculateDailyBonus, calculateStreakBonus, updateStreak } from '../game/streaks'
import { useGameStore } from '../store/gameStore'

interface ResultsState {
  won: boolean
  accuracy: number
  wpm: number
  targetWpm: number
  isBoss: boolean
  damageTaken: number
}

export default function Results() {
  const { levelId } = useParams()
  const location = useLocation()
  const state = location.state as ResultsState | null
  const completedLevels = useGameStore(s => s.completedLevels)
  const completeLevel = useGameStore(s => s.completeLevel)
  const recordedRef = useRef(false)

  useEffect(() => {
    if (recordedRef.current || !state || !state.won || !levelId) return
    recordedRef.current = true
    const isReplay = !!completedLevels[levelId]
    const stars = state.isBoss
      ? calculateBossStars({ accuracy: state.accuracy, damageTaken: state.damageTaken, isReplay })
      : calculateLevelStars({ accuracy: state.accuracy, wpm: state.wpm, targetWpm: state.targetWpm, isReplay })
    completeLevel(levelId, { stars, accuracy: state.accuracy })
    // Note: daily/streak bonuses applied at end of session - simplified for v1: applied on each level completion
    // (for v1 simplicity we skip these here; can be re-added)
  }, [state, levelId, completedLevels, completeLevel])

  if (!state || !levelId) return <Navigate to="/" replace />

  if (!state.won) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-4xl">💀 Defeated!</h2>
        <p>Don't give up, brave knight!</p>
        <div className="space-x-4">
          <Link to={`/play/${levelId}`} className="bg-amber-500 text-amber-950 px-6 py-2 rounded font-bold">Try Again</Link>
          <Link to="/worlds" className="bg-amber-700 px-6 py-2 rounded">World Map</Link>
        </div>
      </div>
    )
  }

  const earned = completedLevels[levelId]?.stars ?? 0
  return (
    <div className="text-center space-y-4">
      <h2 className="text-4xl">🏆 Victory!</h2>
      <div className="text-6xl">{'⭐'.repeat(earned)}</div>
      <div>Accuracy: {state.accuracy}% | Speed: {state.wpm} WPM</div>
      <div className="space-x-4">
        <Link to={`/play/${levelId}`} className="bg-amber-700 px-6 py-2 rounded">Replay</Link>
        <Link to="/worlds" className="bg-amber-500 text-amber-950 px-6 py-2 rounded font-bold">Continue Quest</Link>
      </div>
    </div>
  )
}
```

**Step 2:** Verify in browser — complete Level 1-1, see results, stars added in nav.

**Step 3:** Commit

```bash
git add -A && git commit -m "feat: add results page with star awards

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

### Task 5.4: Boss battle support

**Files:**
- Modify: `src/pages/Play.tsx`

**Step 1:** Add boss-mode branch. When `level.boss` is defined, instead of spawning waves, present sequential typing prompts equal to `boss.hp`. Each correctly-typed phrase deals 1 damage. Mistyping does nothing destructive (just records mistake count). Knight starts with 5 HP; HP decreases when player fails to complete a prompt within a per-phase time limit (use a simple timer per prompt, e.g., 8 seconds for tier 4-5).

**Implementation approach:** Refactor `Play.tsx` to detect `level.boss` at the top and render either `<RegularGame />` or `<BossGame />`. Extract regular logic into `src/game/RegularGame.tsx` and create `src/game/BossGame.tsx`.

```tsx
// src/game/BossGame.tsx (sketch)
// - Pull random tier-appropriate word/sentence each round
// - Show prompt + countdown timer (8s tier 4, 6s tier 5)
// - On enter: check correctness, deal damage on full match, reset prompt
// - On timeout: HP -1, advance to next prompt
// - End when boss.hp damage dealt (won) or HP reaches 0 (lost)
// - On end: navigate to /results/:levelId with isBoss: true and damageTaken
```

(Engineer: write 2 unit tests for the boss timer/damage logic in `src/game/bossLogic.ts` first, following the same TDD pattern as Task 4.1. Keep visual/component code untested for v1.)

**Step 2:** Verify by playing through to Level 1-10 and defeating The Wolf.

**Step 3:** Commit

```bash
git add -A && git commit -m "feat: implement boss battle gameplay

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

### Task 5.5: Star Shop / Redemption

**Files:**
- Modify: `src/pages/StarShop.tsx`
- Create: `src/data/milestones.ts`

**Step 1:** Create `src/data/milestones.ts`

```ts
export interface Milestone {
  stars: number
  cashValue: number
  label: string
}

export const MILESTONES: Milestone[] = [
  { stars: 50, cashValue: 1.0, label: '$1.00' },
  { stars: 100, cashValue: 2.5, label: '$2.50' },
  { stars: 250, cashValue: 7.0, label: '$7.00' },
]
```

**Step 2:** Implement `src/pages/StarShop.tsx`

```tsx
import { useGameStore } from '../store/gameStore'
import { MILESTONES } from '../data/milestones'

export default function StarShop() {
  const stars = useGameStore(s => s.stars)
  const redemptions = useGameStore(s => s.redemptions)
  const redeem = useGameStore(s => s.redeemStars)

  function handleRedeem(starCost: number, cash: number) {
    const ok = window.confirm(`Show this to Dad: redeem ${starCost} stars for $${cash.toFixed(2)}?`)
    if (ok) {
      redeem(starCost, cash)
      alert('Stars redeemed! Show this screen to Dad to collect your reward.')
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">⭐ Star Shop</h2>
      <p>You have <span className="text-yellow-300 font-bold">{stars}</span> stars.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {MILESTONES.map(m => {
          const can = stars >= m.stars
          return (
            <div key={m.stars} className={`p-6 rounded-lg ${can ? 'bg-amber-700' : 'bg-amber-950 opacity-60'}`}>
              <div className="text-3xl font-bold">{m.label}</div>
              <div className="my-2">{m.stars} ⭐</div>
              <button
                disabled={!can}
                onClick={() => handleRedeem(m.stars, m.cashValue)}
                className="bg-amber-500 text-amber-950 px-4 py-2 rounded font-bold disabled:cursor-not-allowed"
              >
                Redeem
              </button>
            </div>
          )
        })}
      </div>
      <div>
        <h3 className="text-2xl font-bold mt-8">Redemption History</h3>
        {redemptions.length === 0 && <p>No redemptions yet.</p>}
        <ul className="space-y-2">
          {redemptions.map((r, i) => (
            <li key={i} className="bg-amber-800 p-3 rounded">
              {new Date(r.date).toLocaleDateString()} — {r.starsSpent} ⭐ → ${r.cashValue.toFixed(2)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
```

**Step 3:** Verify in browser. Earn stars in dev mode by setting `useGameStore.setState({ stars: 100 })` in console; redeem and verify history.

**Step 4:** Commit

```bash
git add -A && git commit -m "feat: add star shop with milestone redemption and history

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

## Phase 6: Polish & Validation

### Task 6.1: Daily and streak bonus integration

**Files:**
- Modify: `src/store/gameStore.ts`
- Modify: `src/pages/Results.tsx`

**Step 1:** Add streak/daily logic to `completeLevel` action (track date, count today's levels, award bonuses on first qualifying level of day, check streak).

**Step 2:** Update Results page to display "+2 daily bonus!" or "+3 streak bonus!" toasts.

**Step 3:** Update tests in `src/store/gameStore.test.ts` to cover bonus logic.

**Step 4:** Commit

```bash
git add -A && git commit -m "feat: integrate daily and streak bonuses

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

### Task 6.2: Final smoke test

**Step 1:** Run all tests

Run: `npm run test:run`
Expected: All tests pass.

**Step 2:** Build production bundle

Run: `npm run build`
Expected: Build succeeds, no TS errors.

**Step 3:** Manual playthrough

- Start fresh (clear LocalStorage)
- Beat World 1, Levels 1-1 through 1-10
- Verify Wolf boss unlocks World 2
- Earn at least 50 stars and redeem for $1
- Verify redemption appears in history
- Verify streak counter persists after a refresh (mock dates if needed)

**Step 4:** Commit any final fixes

```bash
git add -A && git commit -m "chore: final polish and validation

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

---

## Out of Scope (v1 — explicitly NOT in this plan)

- Parent dashboard / PIN auth
- Sound effects / music
- Sprite art (using emoji placeholders)
- Multiple player profiles
- Backend / cloud sync
- Achievements / badges
- Leaderboards

These will be tackled in a future v2 plan.
