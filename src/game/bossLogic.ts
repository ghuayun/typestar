export function tickBossTimer(remainingMs: number, deltaMs: number): number {
  return Math.max(0, remainingMs - deltaMs)
}

export function resolveBossInput(typed: string, target: string): { match: boolean } {
  return { match: typed === target }
}
