import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { updateStreak, calculateStreakBonus } from '../game/streaks'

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

export interface CompleteLevelResult {
  levelStars: number
  streakBonus: number
  dailyBonus: number
}

interface GameState {
  stars: number
  totalStarsEarned: number
  completedLevels: Record<string, CompletedLevel>
  redemptions: Redemption[]
  streak: { currentStreak: number; lastPlayedDate: string } | undefined
  levelsCompletedToday: { date: string; count: number }
  soundOn: boolean
  musicOn: boolean

  completeLevel: (levelId: string, result: { stars: number; accuracy: number }) => CompleteLevelResult
  redeemStars: (stars: number, cashValue: number) => boolean
  setSoundOn: (on: boolean) => void
  setMusicOn: (on: boolean) => void
  reset: () => void
}

const initial = {
  stars: 0,
  totalStarsEarned: 0,
  completedLevels: {},
  redemptions: [],
  streak: undefined,
  levelsCompletedToday: { date: '', count: 0 },
  soundOn: true,
  musicOn: true,
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...initial,
      completeLevel: (levelId, result) => {
        const state = get()
        const existing = state.completedLevels[levelId]
        const isReplay = !!existing
        const levelStars = isReplay ? Math.min(result.stars, 1) : result.stars
        const newBest = !existing || result.stars > existing.stars
          ? { stars: result.stars, accuracy: result.accuracy, completedAt: new Date().toISOString() }
          : existing

        let streakBonus = 0
        let dailyBonus = 0
        let newStreak = state.streak
        let newLevelsToday = state.levelsCompletedToday

        if (!isReplay) {
          const today = new Date().toISOString().slice(0, 10)
          const isFirstOfDay =
            state.levelsCompletedToday.date !== today || state.levelsCompletedToday.count === 0
          newStreak = updateStreak(state.streak, today)
          const newCount = isFirstOfDay ? 1 : state.levelsCompletedToday.count + 1
          newLevelsToday = { date: today, count: newCount }
          streakBonus = isFirstOfDay ? calculateStreakBonus(newStreak.currentStreak) : 0
          dailyBonus = newCount === 3 ? 2 : 0
        }

        const totalAdded = levelStars + streakBonus + dailyBonus
        set({
          stars: state.stars + totalAdded,
          totalStarsEarned: state.totalStarsEarned + totalAdded,
          completedLevels: { ...state.completedLevels, [levelId]: newBest },
          streak: newStreak,
          levelsCompletedToday: newLevelsToday,
        })
        return { levelStars, streakBonus, dailyBonus }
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
      setSoundOn: (on) => set({ soundOn: on }),
      setMusicOn: (on) => set({ musicOn: on }),
    }),
    { name: 'typestar-game-state' }
  )
)
