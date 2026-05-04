import { describe, it, expect } from 'vitest'
import { generateTrainerPrompts } from './trainer'

describe('generateTrainerPrompts', () => {
  it('returns the requested number of letter prompts from the char pool', () => {
    const prompts = generateTrainerPrompts({
      name: 'home row left',
      chars: ['a', 's', 'd', 'f'],
      promptCount: 30,
    })
    expect(prompts.length).toBe(30)
    expect(prompts.every(p => ['a', 's', 'd', 'f'].includes(p))).toBe(true)
  })

  it('avoids immediate repeats in letter lessons when possible', () => {
    const prompts = generateTrainerPrompts({
      name: 'home row',
      chars: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
      promptCount: 50,
    })
    let repeats = 0
    for (let i = 1; i < prompts.length; i++) {
      if (prompts[i] === prompts[i - 1]) repeats++
    }
    expect(repeats).toBeLessThan(5)
  })

  it('returns words when isWords is true', () => {
    const words = ['cat', 'dog', 'sun']
    const prompts = generateTrainerPrompts({
      name: 'simple words',
      words,
      isWords: true,
      promptCount: 10,
    })
    expect(prompts.length).toBe(10)
    expect(prompts.every(p => words.includes(p))).toBe(true)
  })
})
