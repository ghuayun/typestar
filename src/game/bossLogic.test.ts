import { describe, it, expect } from 'vitest'
import { tickBossTimer, resolveBossInput } from './bossLogic'

describe('tickBossTimer', () => {
  it('decrements remaining time by delta', () => {
    expect(tickBossTimer(8000, 1000)).toBe(7000)
  })

  it('clamps to zero when delta exceeds remaining', () => {
    expect(tickBossTimer(500, 1000)).toBe(0)
  })

  it('returns zero when already at zero', () => {
    expect(tickBossTimer(0, 100)).toBe(0)
  })
})

describe('resolveBossInput', () => {
  it('matches when typed exactly equals target', () => {
    expect(resolveBossInput('hello', 'hello')).toEqual({ match: true })
  })

  it('does not match a partial prefix', () => {
    expect(resolveBossInput('hel', 'hello')).toEqual({ match: false })
  })

  it('does not match an empty string against a non-empty target', () => {
    expect(resolveBossInput('', 'hello')).toEqual({ match: false })
  })

  it('does not match when extra characters are present', () => {
    expect(resolveBossInput('hello!', 'hello')).toEqual({ match: false })
  })
})
