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
import TrainerGame from '../game/TrainerGame'
import { sfx } from '../audio/audio'

const ARENA_WIDTH = 800
const KNIGHT_X = 50

export default function Play() {
  const { levelId } = useParams()
  const level = getLevelById(levelId!)
  if (!level) return <div>Level not found</div>
  if (level.trainer) return <TrainerGame level={level} />
  if (level.boss) return <BossGame level={level} />
  return <RegularGame level={level} />
}

function RegularGame({ level }: { level: NonNullable<ReturnType<typeof getLevelById>> }) {
  const navigate = useNavigate()
  const enemySpeed = level.enemySpeed
  const maxHp = level.startHp
  const [enemies, setEnemies] = useState<Enemy[]>([])
  const [hp, setHp] = useState(maxHp)
  const [input, setInput] = useState('')
  const [spawned, setSpawned] = useState(0)
  const [defeated, setDefeated] = useState(0)
  const [correctChars, setCorrectChars] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [startTime] = useState(() => Date.now())
  const spawnTimerRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const enemiesRef = useRef<Enemy[]>([])
  const spawnedRef = useRef(0)

  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => { enemiesRef.current = enemies }, [enemies])
  useEffect(() => { spawnedRef.current = spawned }, [spawned])

  const tick = useCallback((delta: number) => {
    spawnTimerRef.current += delta
    const advanced = advanceEnemies(enemiesRef.current, delta, enemySpeed)
    const hit = advanced.find(e => e.alive && e.x <= KNIGHT_X)
    let next = advanced
    if (hit) {
      next = advanced.map(e => e.id === hit.id ? { ...e, alive: false } : e)
      setHp(h => h - 1)
      sfx.enemyHit()
    }
    if (spawnTimerRef.current >= level.spawnIntervalMs && spawnedRef.current < level.enemyCount) {
      spawnTimerRef.current = 0
      const id = spawnedRef.current
      next = [...next, createEnemy(`e-${id}`, getRandomWord(level.tier), ARENA_WIDTH)]
      setSpawned(s => s + 1)
    }
    enemiesRef.current = next
    setEnemies(next)
  }, [level, enemySpeed])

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
      state: { won, accuracy, wpm, targetWpm: level.speedTargetWpm, isBoss: false, damageTaken: maxHp - hp },
    })
  }, [running, level, hp, defeated, correctChars, mistakes, startTime, navigate, maxHp])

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
        sfx.enemyDefeat()
      } else {
        setMistakes(m => m + typed.length)
        sfx.typeWrong()
      }
      enemiesRef.current = next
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
        <HealthBar current={hp} max={maxHp} />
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
