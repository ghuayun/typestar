import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Level } from '../data/levels'
import { calculateAccuracy } from './scoring'
import { generateTrainerPrompts } from './trainer'
import Keyboard from '../components/Keyboard'
import { sfx } from '../audio/audio'

export default function TrainerGame({ level }: { level: Level }) {
  const trainer = level.trainer!
  const navigate = useNavigate()
  const [prompts] = useState(() => generateTrainerPrompts(trainer))
  const [idx, setIdx] = useState(0)
  const [typed, setTyped] = useState('')
  const [correctChars, setCorrectChars] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [shake, setShake] = useState(false)
  const [startTime] = useState(() => Date.now())

  const current = prompts[idx] ?? ''
  const expected = current[typed.length]

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (idx >= prompts.length) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const key = e.key
      if (key.length !== 1) return
      e.preventDefault()
      const want = expected
      if (!want) return
      if (key.toLowerCase() === want.toLowerCase()) {
        const newTyped = typed + want.toLowerCase()
        setCorrectChars(c => c + 1)
        if (newTyped === current) {
          setTyped('')
          setIdx(i => i + 1)
          sfx.enemyDefeat()
        } else {
          setTyped(newTyped)
          sfx.typeCorrect()
        }
      } else {
        setMistakes(m => m + 1)
        setShake(true)
        sfx.typeWrong()
        window.setTimeout(() => setShake(false), 180)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [typed, current, expected, idx, prompts.length])

  useEffect(() => {
    if (idx < prompts.length) return
    const timeMs = Date.now() - startTime
    const wpm = timeMs > 0 ? Math.round((correctChars / 5) / (timeMs / 60000)) : 0
    const accuracy = calculateAccuracy(correctChars, mistakes)
    navigate(`/results/${level.id}`, {
      state: {
        won: true,
        accuracy,
        wpm,
        targetWpm: level.speedTargetWpm,
        isBoss: false,
        damageTaken: 0,
      },
    })
  }, [idx, prompts.length, correctChars, mistakes, startTime, navigate, level])

  const progress = Math.round((idx / prompts.length) * 100)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="font-bold">📚 {trainer.name}</div>
        <div>{idx} / {prompts.length}</div>
      </div>
      <div className="w-full h-2 bg-amber-950 rounded overflow-hidden">
        <div className="h-full bg-amber-400 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div
        className={`bg-amber-950/50 rounded-lg flex items-center justify-center transition-transform ${shake ? 'animate-pulse' : ''}`}
        style={{ height: 220 }}
      >
        {trainer.isWords ? (
          <div className="text-7xl font-mono tracking-wider">
            <span className="text-green-300">{current.slice(0, typed.length)}</span>
            <span className="text-amber-100 underline decoration-amber-300 decoration-4 underline-offset-8">{current[typed.length] ?? ''}</span>
            <span className="text-amber-50/40">{current.slice(typed.length + 1)}</span>
          </div>
        ) : (
          <span className="text-9xl font-mono text-amber-100">{current}</span>
        )}
      </div>
      <Keyboard nextChar={expected ?? null} />
      <div className="text-center text-amber-200/80 text-sm">
        Press the highlighted key. Wrong keys won't advance — try again.
      </div>
    </div>
  )
}
