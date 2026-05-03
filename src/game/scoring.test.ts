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
