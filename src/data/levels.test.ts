import { describe, it, expect } from 'vitest'
import { LEVELS, getLevelById, isBossLevel, isTrainerLevel } from './levels'

describe('levels', () => {
  it('has 11 trainer levels + 50 quest levels = 61 total', () => {
    expect(LEVELS.length).toBe(61)
  })

  it('world 0 has 11 trainer lessons', () => {
    const trainers = LEVELS.filter(l => l.world === 0)
    expect(trainers.length).toBe(11)
    expect(trainers.every(l => l.trainer !== undefined)).toBe(true)
  })

  it('worlds 1-5 each have 10 levels', () => {
    for (let world = 1; world <= 5; world++) {
      const worldLevels = LEVELS.filter(l => l.world === world)
      expect(worldLevels.length).toBe(10)
    }
  })

  it('every 10th level (boss) is a boss', () => {
    expect(isBossLevel('1-10')).toBe(true)
    expect(isBossLevel('5-10')).toBe(true)
    expect(isBossLevel('1-5')).toBe(false)
  })

  it('boss levels have boss metadata', () => {
    const boss = getLevelById('1-10')
    expect(boss?.boss).toBeDefined()
    expect(boss?.boss?.name).toBe('The Wolf')
  })

  it('trainer levels have trainer metadata', () => {
    expect(isTrainerLevel('0-1')).toBe(true)
    expect(isTrainerLevel('1-1')).toBe(false)
    const t = getLevelById('0-1')
    expect(t?.trainer?.name).toBe('Home Row Left')
    expect(t?.trainer?.chars).toContain('a')
  })

  it('world 1 is easier: slow enemies and 5 HP', () => {
    const l = getLevelById('1-1')
    expect(l?.startHp).toBe(5)
    expect(l?.enemySpeed).toBe(18)
  })
})
