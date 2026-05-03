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
