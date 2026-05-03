import { describe, it, expect } from 'vitest'
import { createEnemy, advanceEnemies, hitEnemy } from './engine'

describe('engine', () => {
  it('createEnemy assigns word and starting position', () => {
    const e = createEnemy('id1', 'sword', 100)
    expect(e.word).toBe('sword')
    expect(e.x).toBe(100)
    expect(e.alive).toBe(true)
  })

  it('advanceEnemies moves them left over time', () => {
    const e = createEnemy('id1', 'sword', 100)
    const moved = advanceEnemies([e], 1000, 20) // 20 px/sec for 1 sec
    expect(moved[0].x).toBe(80)
  })

  it('hitEnemy marks matching enemy dead and returns true', () => {
    const e = createEnemy('id1', 'sword', 100)
    const { enemies, hit } = hitEnemy([e], 'sword')
    expect(hit).toBe(true)
    expect(enemies[0].alive).toBe(false)
  })

  it('hitEnemy on non-match returns false', () => {
    const e = createEnemy('id1', 'sword', 100)
    const { hit } = hitEnemy([e], 'shield')
    expect(hit).toBe(false)
  })

  it('hitEnemy only kills the leftmost matching alive enemy', () => {
    const e1 = createEnemy('a', 'sword', 50)
    const e2 = createEnemy('b', 'sword', 100)
    const { enemies } = hitEnemy([e1, e2], 'sword')
    expect(enemies.find(e => e.id === 'a')?.alive).toBe(false)
    expect(enemies.find(e => e.id === 'b')?.alive).toBe(true)
  })
})
