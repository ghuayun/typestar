import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getLevelById } from '../data/levels'
import { getRandomWord } from '../data/words'
import { type Enemy, advanceEnemies, createEnemy, hitEnemy } from '../game/engine'
import { useGameLoop } from '../game/useGameLoop'
import { calculateAccuracy } from '../game/scoring'
import EnemyView from '../components/EnemyView'
import HealthBar from '../components/HealthBar'
import Keyboard from '../components/Keyboard'
import BossGame from '../game/BossGame'

const ARENA_WIDTH = 800
const KNIGHT_X = 50
const ENEMY_SPEED = 30 // px/sec

export default function Play() {
  const { levelId } = useParams()
  const level = getLevelById(levelId!)
  if (!level) return <div>Level not found</div>
  if (level.boss) return <BossGame level={level} />
  return <RegularGame level={level} />
}

function RegularGame({ level }: { level: NonNullable<ReturnType<typeof getLevelById>> }) {
  const navigate = useNavigate()
  const [enemies, setEnemies] = useState<Enemy[]>([])
  const [hp, setHp] = useState(3)
  const [input, setInput] = useState('')
  const [spawned, setSpawned] = useState(0)
  const [defeated, setDefeated] = useState(0)
  const [correctChars, setCorrectChars] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [startTime] = useState(() => Date.now())
  const spawnTimerRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  const tick = useCallback((delta: number) => {
    spawnTimerRef.current += delta
    setEnemies(prev => {
      let next = advanceEnemies(prev, delta, ENEMY_SPEED)
      // collision (enemy reaches knight)
      const hit = next.find(e => e.alive && e.x <= KNIGHT_X)
      if (hit) {
        next = next.map(e => e.id === hit.id ? { ...e, alive: false } : e)
        setHp(h => h - 1)
      }
      return next
    })
    if (spawnTimerRef.current >= level.spawnIntervalMs && spawned < level.enemyCount) {
      spawnTimerRef.current = 0
      setSpawned(s => s + 1)
      setEnemies(prev => [...prev, createEnemy(`e-${spawned}`, getRandomWord(level.tier), ARENA_WIDTH)])
    }
  }, [level, spawned])

  const running = hp > 0 && (spawned < level.enemyCount || enemies.some(e => e.alive))
  useGameLoop(tick, running)

  // End-of-level handling
  useEffect(() => {
    if (running) return
    const timeMs = Date.now() - startTime
    const wpm = Math.round((correctChars / 5) / (timeMs / 60000))
    const accuracy = calculateAccuracy(correctChars, mistakes)
    const won = hp > 0 && defeated >= level.enemyCount
    navigate(`/results/${level.id}`, {
      state: { won, accuracy, wpm, targetWpm: level.speedTargetWpm, isBoss: false, damageTaken: 3 - hp },
    })
  }, [running, level, hp, defeated, correctChars, mistakes, startTime, navigate])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    const typed = input.trim()
    if (!typed) return
    setEnemies(prev => {
      const { enemies: next, hit } = hitEnemy(prev, typed)
      if (hit) {
        setDefeated(d => d + 1)
        setCorrectChars(c => c + typed.length)
      } else {
        setMistakes(m => m + typed.length)
      }
      return next
    })
    setInput('')
  }

  // Pick the next character Justin should type:
  // prefer the leftmost alive enemy whose word starts with current input;
  // otherwise fall back to the leftmost alive enemy's first character.
  const aliveSorted = enemies.filter(e => e.alive).sort((a, b) => a.x - b.x)
  const matchingEnemy = aliveSorted.find(e => e.word.startsWith(input))
  const target = matchingEnemy ?? aliveSorted[0]
  const nextChar = target ? target.word[matchingEnemy ? input.length : 0] ?? null : null

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <div>Level {level.id}</div>
        <HealthBar current={hp} max={3} />
        <div>{defeated}/{level.enemyCount} defeated</div>
      </div>
      <div className="relative bg-amber-950/50 rounded-lg" style={{ height: 200, width: ARENA_WIDTH }}>
        <div className="absolute" style={{ left: KNIGHT_X, top: '50%', transform: 'translateY(-50%)' }}>
          <span className="text-5xl">🛡️</span>
        </div>
        {enemies.map(e => <EnemyView key={e.id} enemy={e} currentInput={input} />)}
      </div>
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
        placeholder="type the word and press space or enter"
      />
      <Keyboard nextChar={nextChar} />
    </div>
  )
}
