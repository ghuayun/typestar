import tier1 from './tier1.json'
import tier2 from './tier2.json'
import tier3 from './tier3.json'
import tier4 from './tier4.json'
import tier5 from './tier5.json'

export type Tier = 1 | 2 | 3 | 4 | 5

const tiers: Record<Tier, string[]> = {
  1: tier1, 2: tier2, 3: tier3, 4: tier4, 5: tier5,
}

export function getWordsForTier(tier: Tier): string[] {
  return tiers[tier]
}

export function getRandomWord(tier: Tier): string {
  const words = tiers[tier]
  return words[Math.floor(Math.random() * words.length)]
}
