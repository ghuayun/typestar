import { describe, it, expect } from 'vitest'
import { fingerForChar } from './Keyboard'

describe('fingerForChar', () => {
  it('maps home-row letters to correct fingers', () => {
    expect(fingerForChar('a')).toBe('LP')
    expect(fingerForChar('s')).toBe('LR')
    expect(fingerForChar('d')).toBe('LM')
    expect(fingerForChar('f')).toBe('LI')
    expect(fingerForChar('j')).toBe('RI')
    expect(fingerForChar('k')).toBe('RM')
    expect(fingerForChar('l')).toBe('RR')
    expect(fingerForChar(';')).toBe('RP')
  })

  it('maps space to thumb', () => {
    expect(fingerForChar(' ')).toBe('TH')
  })

  it('is case-insensitive', () => {
    expect(fingerForChar('A')).toBe('LP')
    expect(fingerForChar('Q')).toBe('LP')
  })

  it('returns null for unmapped chars', () => {
    expect(fingerForChar('!')).toBe(null)
    expect(fingerForChar('')).toBe(null)
  })
})
