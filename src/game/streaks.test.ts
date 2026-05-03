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
