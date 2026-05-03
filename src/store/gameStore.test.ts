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

  it('records level completion and adds stars (plus first-of-day streak bonus)', () => {
    const result = useGameStore.getState().completeLevel('1-1', { stars: 3, accuracy: 95 })
    expect(result.levelStars).toBe(3)
    expect(result.streakBonus).toBe(1)
    expect(result.dailyBonus).toBe(0)
    expect(useGameStore.getState().stars).toBe(4)
    expect(useGameStore.getState().completedLevels['1-1'].stars).toBe(3)
  })

  it('replay only updates best score, awards 1 star and no bonuses', () => {
    useGameStore.getState().completeLevel('1-1', { stars: 3, accuracy: 95 })
    const replay = useGameStore.getState().completeLevel('1-1', { stars: 1, accuracy: 60 })
    expect(replay.levelStars).toBe(1)
    expect(replay.streakBonus).toBe(0)
    expect(replay.dailyBonus).toBe(0)
    // 3 (level) + 1 (streak first-of-day) + 1 (replay) = 5
    expect(useGameStore.getState().stars).toBe(5)
    expect(useGameStore.getState().completedLevels['1-1'].stars).toBe(3)
  })

  it('first level of day awards streak bonus equal to streak', () => {
    useGameStore.setState({ streak: { currentStreak: 3, lastPlayedDate: '2020-01-01' } })
    const result = useGameStore.getState().completeLevel('1-1', { stars: 2, accuracy: 90 })
    // streak resets to 1 because gap > 1 day, bonus = 1
    expect(result.streakBonus).toBe(1)
  })

  it('3rd level of day awards +2 daily bonus', () => {
    useGameStore.getState().completeLevel('1-1', { stars: 2, accuracy: 90 })
    useGameStore.getState().completeLevel('1-2', { stars: 2, accuracy: 90 })
    const third = useGameStore.getState().completeLevel('1-3', { stars: 2, accuracy: 90 })
    expect(third.dailyBonus).toBe(2)
  })

  it('4th level of same day does not award daily bonus again', () => {
    useGameStore.getState().completeLevel('1-1', { stars: 2, accuracy: 90 })
    useGameStore.getState().completeLevel('1-2', { stars: 2, accuracy: 90 })
    useGameStore.getState().completeLevel('1-3', { stars: 2, accuracy: 90 })
    const fourth = useGameStore.getState().completeLevel('1-4', { stars: 2, accuracy: 90 })
    expect(fourth.dailyBonus).toBe(0)
    expect(fourth.streakBonus).toBe(0)
  })

  it('replay does not award streak/daily bonuses', () => {
    useGameStore.getState().completeLevel('1-1', { stars: 3, accuracy: 95 })
    useGameStore.getState().completeLevel('1-2', { stars: 3, accuracy: 95 })
    const replay = useGameStore.getState().completeLevel('1-1', { stars: 3, accuracy: 95 })
    expect(replay.streakBonus).toBe(0)
    expect(replay.dailyBonus).toBe(0)
    // count stays at 2, so a future fresh level would still be the 3rd
    expect(useGameStore.getState().levelsCompletedToday.count).toBe(2)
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
