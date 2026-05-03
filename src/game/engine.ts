export interface Enemy {
  id: string
  word: string
  x: number
  alive: boolean
}

export function createEnemy(id: string, word: string, x: number): Enemy {
  return { id, word, x, alive: true }
}

export function advanceEnemies(enemies: Enemy[], deltaMs: number, speedPxPerSec: number): Enemy[] {
  const dx = (speedPxPerSec * deltaMs) / 1000
  return enemies.map(e => e.alive ? { ...e, x: e.x - dx } : e)
}

export function hitEnemy(enemies: Enemy[], typed: string): { enemies: Enemy[]; hit: boolean } {
  const target = enemies
    .filter(e => e.alive && e.word === typed)
    .sort((a, b) => a.x - b.x)[0]
  if (!target) return { enemies, hit: false }
  return {
    enemies: enemies.map(e => e.id === target.id ? { ...e, alive: false } : e),
    hit: true,
  }
}
