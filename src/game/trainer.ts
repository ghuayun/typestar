import type { TrainerConfig } from '../data/levels'

/**
 * Generate a sequence of prompts for a trainer lesson.
 * - For letter lessons: random chars from the pool, avoiding immediate repeats so
 *   the kid practices different fingers in succession.
 * - For word lessons: random words from the word list.
 */
export function generateTrainerPrompts(
  trainer: TrainerConfig,
  rand: () => number = Math.random,
): string[] {
  const out: string[] = []
  if (trainer.isWords && trainer.words && trainer.words.length > 0) {
    for (let i = 0; i < trainer.promptCount; i++) {
      out.push(trainer.words[Math.floor(rand() * trainer.words.length)])
    }
    return out
  }
  const chars = trainer.chars ?? []
  if (chars.length === 0) return out
  let last = ''
  for (let i = 0; i < trainer.promptCount; i++) {
    let c = chars[Math.floor(rand() * chars.length)]
    if (chars.length > 1) {
      let safety = 0
      while (c === last && safety++ < 5) {
        c = chars[Math.floor(rand() * chars.length)]
      }
    }
    out.push(c)
    last = c
  }
  return out
}
