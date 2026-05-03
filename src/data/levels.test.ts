import { describe, it, expect } from 'vitest'
import { LEVELS, getLevelById, isBossLevel } from './levels'

describe('levels', () => {
  it('has exactly 50 levels', () => {
    expect(LEVELS.length).toBe(50)
  })

  it('each world has 10 levels', () => {
    for (let world = 1; world <= 5; world++) {
      const worldLevels = LEVELS.filter(l => l.world === world)
      expect(worldLevels.length).toBe(10)
    }
  })

  it('every 10th level is a boss', () => {
    expect(isBossLevel('1-10')).toBe(true)
    expect(isBossLevel('5-10')).toBe(true)
    expect(isBossLevel('1-5')).toBe(false)
  })

  it('boss levels have boss metadata', () => {
    const boss = getLevelById('1-10')
    expect(boss?.boss).toBeDefined()
    expect(boss?.boss?.name).toBe('The Wolf')
  })
})
