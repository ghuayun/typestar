import { Link, useLocation, useParams, Navigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { calculateLevelStars, calculateBossStars } from '../game/scoring'
import { useGameStore } from '../store/gameStore'

interface ResultsState {
  won: boolean
  accuracy: number
  wpm: number
  targetWpm: number
  isBoss: boolean
  damageTaken: number
}

export default function Results() {
  const { levelId } = useParams()
  const location = useLocation()
  const state = location.state as ResultsState | null
  const completedLevels = useGameStore(s => s.completedLevels)
  const completeLevel = useGameStore(s => s.completeLevel)
  const recordedRef = useRef(false)

  useEffect(() => {
    if (recordedRef.current || !state || !state.won || !levelId) return
    recordedRef.current = true
    const isReplay = !!completedLevels[levelId]
    const stars = state.isBoss
      ? calculateBossStars({ accuracy: state.accuracy, damageTaken: state.damageTaken, isReplay })
      : calculateLevelStars({ accuracy: state.accuracy, wpm: state.wpm, targetWpm: state.targetWpm, isReplay })
    completeLevel(levelId, { stars, accuracy: state.accuracy })
    // Note: daily/streak bonuses applied at end of session - simplified for v1: applied on each level completion
    // (for v1 simplicity we skip these here; can be re-added)
  }, [state, levelId, completedLevels, completeLevel])

  if (!state || !levelId) return <Navigate to="/" replace />

  if (!state.won) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-4xl">💀 Defeated!</h2>
        <p>Don't give up, brave knight!</p>
        <div className="space-x-4">
          <Link to={`/play/${levelId}`} className="bg-amber-500 text-amber-950 px-6 py-2 rounded font-bold">Try Again</Link>
          <Link to="/worlds" className="bg-amber-700 px-6 py-2 rounded">World Map</Link>
        </div>
      </div>
    )
  }

  const earned = completedLevels[levelId]?.stars ?? 0
  return (
    <div className="text-center space-y-4">
      <h2 className="text-4xl">🏆 Victory!</h2>
      <div className="text-6xl">{'⭐'.repeat(earned)}</div>
      <div>Accuracy: {state.accuracy}% | Speed: {state.wpm} WPM</div>
      <div className="space-x-4">
        <Link to={`/play/${levelId}`} className="bg-amber-700 px-6 py-2 rounded">Replay</Link>
        <Link to="/worlds" className="bg-amber-500 text-amber-950 px-6 py-2 rounded font-bold">Continue Quest</Link>
      </div>
    </div>
  )
}
