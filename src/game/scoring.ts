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
