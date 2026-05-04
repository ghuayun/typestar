import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Level } from '../data/levels'
import { getRandomWord } from '../data/words'
import { useGameLoop } from './useGameLoop'
import { calculateAccuracy } from './scoring'
import { tickBossTimer, resolveBossInput } from './bossLogic'
import HealthBar from '../components/HealthBar'
import Keyboard from '../components/Keyboard'
import { sfx } from '../audio/audio'

const PLAYER_MAX_HP = 5

function promptDurationMs(tier: number): number {
  return tier >= 5 ? 6000 : 8000
}

export default function BossGame({ level }: { level: Level }) {
  const navigate = useNavigate()
  const boss = level.boss!
  const promptMs = promptDurationMs(level.tier)

  const [playerHp, setPlayerHp] = useState(PLAYER_MAX_HP)
  const [bossDamage, setBossDamage] = useState(0)
  const [prompt, setPrompt] = useState(() => getRandomWord(level.tier))
  const [remainingMs, setRemainingMs] = useState(promptMs)
  const [input, setInput] = useState('')
  const [correctChars, setCorrectChars] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [startTime] = useState(() => Date.now())
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  const advancePrompt = useCallback(() => {
    setPrompt(getRandomWord(level.tier))
    setRemainingMs(promptMs)
    setInput('')
  }, [level.tier, promptMs])

  const running = playerHp > 0 && bossDamage < boss.hp

  const tick = useCallback((delta: number) => {
    setRemainingMs(prev => {
      const next = tickBossTimer(prev, delta)
      if (next === 0 && prev > 0) {
        setPlayerHp(h => h - 1)
        setPrompt(getRandomWord(level.tier))
        setInput('')
        return promptMs
      }
      return next
    })
  }, [level.tier, promptMs])

  useGameLoop(tick, running)

  useEffect(() => {
    if (running) return
    const timeMs = Date.now() - startTime
    const wpm = timeMs > 0 ? Math.round((correctChars / 5) / (timeMs / 60000)) : 0
    const accuracy = calculateAccuracy(correctChars, mistakes)
    const won = playerHp > 0 && bossDamage >= boss.hp
    navigate(`/results/${level.id}`, {
      state: { won, accuracy, wpm, targetWpm: level.speedTargetWpm, isBoss: true, damageTaken: PLAYER_MAX_HP - playerHp },
    })
  }, [running, level, playerHp, bossDamage, boss.hp, correctChars, mistakes, startTime, navigate])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    const typed = input.trim()
    if (!typed) return
    const { match } = resolveBossInput(typed, prompt)
    if (match) {
      setBossDamage(d => d + 1)
      setCorrectChars(c => c + typed.length)
      advancePrompt()
      sfx.bossHit()
    } else {
      setMistakes(m => m + typed.length)
      sfx.typeWrong()
    }
  }

  const bossHpPct = Math.max(0, Math.round(((boss.hp - bossDamage) / boss.hp) * 100))
  const timerPct = Math.round((remainingMs / promptMs) * 100)
  // Next char: if input is a correct prefix, show the next char to type; otherwise show first char.
  const nextChar = prompt.startsWith(input) ? prompt[input.length] ?? null : prompt[0] ?? null

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>Level {level.id}</div>
        <HealthBar current={playerHp} max={PLAYER_MAX_HP} />
        <div>{bossDamage}/{boss.hp} damage</div>
      </div>
      <div className="space-y-2">
        <div className="text-2xl font-bold text-amber-100">{boss.name}</div>
        <div className="w-full h-4 bg-amber-950 rounded overflow-hidden border border-amber-700">
          <div className="h-full bg-red-600 transition-all" style={{ width: `${bossHpPct}%` }} />
        </div>
      </div>
      <div className="bg-amber-950/50 rounded-lg flex items-center justify-center" style={{ height: 200 }}>
        <span className="text-5xl font-mono text-amber-50">{prompt}</span>
      </div>
      <div className="w-full h-2 bg-amber-950 rounded overflow-hidden">
        <div className="h-full bg-amber-400 transition-all" style={{ width: `${timerPct}%` }} />
      </div>
      <div className="text-sm text-amber-200/70 text-right">{(remainingMs / 1000).toFixed(1)}s</div>
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="w-full p-3 text-2xl font-mono rounded bg-amber-50 text-amber-950"
        placeholder="type the prompt and press space or enter"
      />
      <Keyboard nextChar={nextChar} />
    </div>
  )
}
