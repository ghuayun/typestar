import type { Enemy } from '../game/engine'

export default function EnemyView({ enemy, currentInput }: { enemy: Enemy; currentInput: string }) {
  if (!enemy.alive) return null
  const matched = enemy.word.startsWith(currentInput) ? currentInput : ''
  const rest = enemy.word.slice(matched.length)
  return (
    <div className="absolute" style={{ left: `${enemy.x}px`, top: '50%', transform: 'translateY(-50%)' }}>
      <div className="text-4xl">👹</div>
      <div className="bg-amber-950 px-2 py-1 rounded mt-1 text-center">
        <span className="text-green-400 font-mono">{matched}</span>
        <span className="font-mono">{rest}</span>
      </div>
    </div>
  )
}
