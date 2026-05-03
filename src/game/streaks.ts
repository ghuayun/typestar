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
