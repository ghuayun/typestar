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
