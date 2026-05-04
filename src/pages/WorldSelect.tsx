import { Link } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'

const WORLDS = [
  { id: 0, name: 'Training Grounds', emoji: '📚' },
  { id: 1, name: 'Village Training', emoji: '🏘️' },
  { id: 2, name: 'Dark Forest', emoji: '🌲' },
  { id: 3, name: 'Mountain Pass', emoji: '⛰️' },
  { id: 4, name: 'Shadow Castle', emoji: '🏰' },
  { id: 5, name: "Dragon's Lair", emoji: '🐉' },
]

export default function WorldSelect() {
  const completed = useGameStore(s => s.completedLevels)
  function isUnlocked(worldId: number): boolean {
    if (worldId === 0 || worldId === 1) return true
    return !!completed[`${worldId - 1}-10`]
  }
  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold">Choose Your World</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {WORLDS.map(w => {
          const unlocked = isUnlocked(w.id)
          return unlocked ? (
            <Link key={w.id} to={`/world/${w.id}`} className="bg-amber-800 hover:bg-amber-700 p-6 rounded-lg text-center">
              <div className="text-5xl">{w.emoji}</div>
              <div className="mt-2 font-bold">World {w.id}</div>
              <div>{w.name}</div>
            </Link>
          ) : (
            <div key={w.id} className="bg-amber-950 opacity-50 p-6 rounded-lg text-center">
              <div className="text-5xl">🔒</div>
              <div className="mt-2 font-bold">World {w.id}</div>
              <div>{w.name}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
