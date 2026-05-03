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
