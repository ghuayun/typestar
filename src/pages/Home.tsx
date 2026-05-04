import { Link } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'

export default function Home() {
  const reset = useGameStore(s => s.reset)
  const stars = useGameStore(s => s.stars)
  const totalEarned = useGameStore(s => s.totalStarsEarned)
  const completedCount = useGameStore(s => Object.keys(s.completedLevels).length)

  function handleReset() {
    const ok = window.confirm(
      `Reset all progress?\n\nThis will erase:\n• ${stars} stars in your pouch\n• ${completedCount} completed levels\n• ${totalEarned} total stars earned\n• All redemption history and streaks\n\nThis cannot be undone.`
    )
    if (ok) reset()
  }

  return (
    <div className="text-center space-y-6 mt-12">
      <h1 className="text-5xl font-bold">⚔️ TypeStar</h1>
      <p className="text-xl">A typing quest for brave knights!</p>
      <div>
        <Link to="/worlds" className="inline-block bg-amber-500 text-amber-950 px-8 py-3 rounded-lg text-xl font-bold hover:bg-amber-400">
          Start Quest
        </Link>
      </div>
      {(totalEarned > 0 || completedCount > 0) && (
        <div className="pt-12">
          <button
            onClick={handleReset}
            className="text-sm text-amber-200/50 hover:text-red-300 underline"
          >
            Reset all progress
          </button>
        </div>
      )}
    </div>
  )
}
