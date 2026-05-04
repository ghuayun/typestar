import { Link, useLocation, useParams, Navigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { calculateLevelStars, calculateBossStars } from '../game/scoring'
import { getLevelById } from '../data/levels'
import { useGameStore, type CompleteLevelResult } from '../store/gameStore'
import { sfx } from '../audio/audio'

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
  const [bonus, setBonus] = useState<CompleteLevelResult | null>(null)

  useEffect(() => {
    if (recordedRef.current || !state || !levelId) return
    recordedRef.current = true
    if (!state.won) {
      sfx.defeat()
      return
    }
    const isReplay = !!completedLevels[levelId]
    const stars = state.isBoss
      ? calculateBossStars({ accuracy: state.accuracy, damageTaken: state.damageTaken, isReplay })
      : calculateLevelStars({ accuracy: state.accuracy, wpm: state.wpm, targetWpm: state.targetWpm, isReplay })
    const result = completeLevel(levelId, { stars, accuracy: state.accuracy })
    setBonus(result)
    sfx.victory()
    // Play one star chime per earned star, with a small delay so they stagger.
    for (let i = 0; i < stars; i++) {
      window.setTimeout(() => sfx.starEarn(), 600 + i * 250)
    }
  }, [state, levelId, completedLevels, completeLevel])

  if (!state || !levelId) return <Navigate to="/" replace />

  const level = getLevelById(levelId)
  const worldPath = level ? `/world/${level.world}` : '/worlds'

  if (!state.won) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-4xl">💀 Defeated!</h2>
        <p>Don't give up, brave knight!</p>
        <div className="space-x-4">
          <Link to={`/play/${levelId}`} className="bg-amber-500 text-amber-950 px-6 py-2 rounded font-bold">Try Again</Link>
          <Link to={worldPath} className="bg-amber-700 px-6 py-2 rounded">Back to World</Link>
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
      {bonus && bonus.streakBonus > 0 && (
        <div className="text-xl text-amber-300">🔥 +{bonus.streakBonus} streak bonus!</div>
      )}
      {bonus && bonus.dailyBonus > 0 && (
        <div className="text-xl text-amber-300">📅 +{bonus.dailyBonus} daily bonus!</div>
      )}
      <div className="space-x-4">
        <Link to={`/play/${levelId}`} className="bg-amber-700 px-6 py-2 rounded">Replay</Link>
        <Link to={worldPath} className="bg-amber-500 text-amber-950 px-6 py-2 rounded font-bold">Continue Quest</Link>
      </div>
    </div>
  )
}
