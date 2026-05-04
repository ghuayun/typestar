import type { Tier } from './words'

export interface TrainerConfig {
  name: string
  chars?: string[]
  words?: string[]
  promptCount: number
  isWords?: boolean
}

export interface Level {
  id: string
  world: number
  number: number
  tier: Tier
  enemyCount: number
  spawnIntervalMs: number
  speedTargetWpm: number
  enemySpeed: number
  startHp: number
  boss?: { name: string; phases: number; hp: number }
  trainer?: TrainerConfig
}

const BOSSES = [
  { name: 'The Wolf', phases: 2, hp: 6 },
  { name: 'The Troll', phases: 3, hp: 9 },
  { name: 'The Griffin', phases: 3, hp: 12 },
  { name: 'The Sorcerer', phases: 3, hp: 15 },
  { name: 'The Dragon King', phases: 4, hp: 20 },
]

const TRAINER_LESSONS: { name: string; chars?: string[]; words?: string[]; promptCount: number; isWords?: boolean }[] = [
  { name: 'Home Row Left', chars: ['a', 's', 'd', 'f', 'g'], promptCount: 20 },
  { name: 'Home Row Right', chars: ['h', 'j', 'k', 'l'], promptCount: 20 },
  { name: 'Home Row', chars: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], promptCount: 25 },
  { name: 'Top Row Left', chars: ['q', 'w', 'e', 'r', 't'], promptCount: 20 },
  { name: 'Top Row Right', chars: ['y', 'u', 'i', 'o', 'p'], promptCount: 20 },
  { name: 'Top Row', chars: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], promptCount: 25 },
  { name: 'Bottom Row Left', chars: ['z', 'x', 'c', 'v', 'b'], promptCount: 20 },
  { name: 'Bottom Row Right', chars: ['n', 'm'], promptCount: 15 },
  { name: 'Bottom Row', chars: ['z', 'x', 'c', 'v', 'b', 'n', 'm'], promptCount: 20 },
  { name: 'All Letters Mixed', chars: 'abcdefghijklmnopqrstuvwxyz'.split(''), promptCount: 30 },
  { name: 'Simple Words', words: ['cat', 'dog', 'sun', 'run', 'fox', 'bee', 'owl', 'egg', 'cup', 'hat', 'bed', 'top', 'pen', 'map', 'red'], promptCount: 15, isWords: true },
]

function buildLevels(): Level[] {
  const levels: Level[] = []

  // World 0: Training Grounds
  TRAINER_LESSONS.forEach((lesson, idx) => {
    levels.push({
      id: `0-${idx + 1}`,
      world: 0,
      number: idx + 1,
      tier: 1,
      enemyCount: 0,
      spawnIntervalMs: 0,
      speedTargetWpm: lesson.isWords ? 10 : 8,
      enemySpeed: 0,
      startHp: 0,
      trainer: {
        name: lesson.name,
        chars: lesson.chars,
        words: lesson.words,
        promptCount: lesson.promptCount,
        isWords: lesson.isWords,
      },
    })
  })

  // Worlds 1-5: regular quest
  const speedByTier: Record<number, number> = { 1: 18, 2: 24, 3: 28, 4: 32, 5: 36 }
  for (let w = 1; w <= 5; w++) {
    for (let n = 1; n <= 10; n++) {
      const isBoss = n === 10
      const baseSpawn = w === 1
        ? Math.max(2000, 5000 - n * 150)
        : Math.max(1500, 4000 - w * 400 - n * 100)
      levels.push({
        id: `${w}-${n}`,
        world: w,
        number: n,
        tier: w as Tier,
        enemyCount: isBoss ? 0 : 5 + n,
        spawnIntervalMs: baseSpawn,
        speedTargetWpm: 10 + w * 5 + Math.floor(n / 2),
        enemySpeed: speedByTier[w],
        startHp: w === 1 ? 5 : 3,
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

export function isTrainerLevel(id: string): boolean {
  return getLevelById(id)?.trainer !== undefined
}
