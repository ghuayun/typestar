import { Link, useParams } from 'react-router-dom'
import { LEVELS } from '../data/levels'
import { useGameStore } from '../store/gameStore'

export default function LevelSelect() {
  const { worldId } = useParams()
  const w = Number(worldId)
  const levels = LEVELS.filter(l => l.world === w)
  const completed = useGameStore(s => s.completedLevels)

  function isUnlocked(idx: number): boolean {
    if (idx === 0) return true
    const prev = levels[idx - 1]
    return !!completed[prev.id]
  }

  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold">World {w}</h2>
      <div className="grid grid-cols-5 gap-3">
        {levels.map((l, i) => {
          const done = completed[l.id]
          const unlocked = isUnlocked(i)
          const className = `p-4 rounded-lg text-center ${unlocked ? 'bg-amber-800 hover:bg-amber-700' : 'bg-amber-950 opacity-50'}`
          const content = (
            <>
              <div className="text-2xl">{l.boss ? '🐉' : l.trainer ? '📚' : '⚔️'}</div>
              <div className="font-bold">{l.trainer ? l.trainer.name : `Lvl ${l.number}`}</div>
              <div className="text-yellow-300 text-sm">{done ? '⭐'.repeat(done.stars) : ''}</div>
            </>
          )
          return unlocked
            ? <Link key={l.id} to={`/play/${l.id}`} className={className}>{content}</Link>
            : <div key={l.id} className={className}>{content}</div>
        })}
      </div>
    </div>
  )
}
