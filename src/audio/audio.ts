/**
 * Web Audio synthesis for SFX + a tiny looping medieval-feeling melody.
 *
 * No external audio files are used — every sound is generated on the fly with
 * oscillators + gain envelopes. Browsers block AudioContext until a user
 * gesture, so getCtx() lazily creates and resumes on first call.
 */

let ctx: AudioContext | null = null
let soundOn = true
let musicOn = true
let musicTimer: number | null = null
let musicStep = 0

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => { /* ignore */ })
  return ctx
}

interface ToneOpts {
  freq: number
  type?: OscillatorType
  duration: number
  volume?: number
  attackMs?: number
  releaseMs?: number
  delayMs?: number
}

function tone(opts: ToneOpts) {
  if (!soundOn) return
  const c = getCtx()
  if (!c) return
  const startAt = c.currentTime + (opts.delayMs ?? 0) / 1000
  const att = (opts.attackMs ?? 4) / 1000
  const rel = (opts.releaseMs ?? 60) / 1000
  const dur = opts.duration / 1000
  const peak = opts.volume ?? 0.12
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = opts.type ?? 'square'
  osc.frequency.value = opts.freq
  gain.gain.setValueAtTime(0.0001, startAt)
  gain.gain.exponentialRampToValueAtTime(peak, startAt + att)
  gain.gain.setValueAtTime(peak, startAt + Math.max(att, dur - rel))
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur)
  osc.connect(gain).connect(c.destination)
  osc.start(startAt)
  osc.stop(startAt + dur + 0.02)
}

function chord(freqs: number[], duration: number, volume = 0.08, type: OscillatorType = 'square') {
  freqs.forEach(f => tone({ freq: f, duration, volume, type }))
}

function arp(freqs: number[], stepMs: number, dur = 140, volume = 0.1, type: OscillatorType = 'square') {
  freqs.forEach((f, i) => tone({ freq: f, duration: dur, volume, type, delayMs: i * stepMs }))
}

export const sfx = {
  typeCorrect: () => tone({ freq: 880, type: 'sine', duration: 50, volume: 0.04, releaseMs: 30 }),
  typeWrong: () => tone({ freq: 120, type: 'sawtooth', duration: 140, volume: 0.08 }),
  enemyDefeat: () => arp([523, 659, 784], 60, 90, 0.1),
  enemyHit: () => tone({ freq: 80, type: 'sawtooth', duration: 220, volume: 0.18, releaseMs: 80 }),
  bossHit: () => {
    tone({ freq: 65, type: 'sawtooth', duration: 320, volume: 0.22, releaseMs: 120 })
    tone({ freq: 220, type: 'square', duration: 120, volume: 0.06, delayMs: 30 })
  },
  levelComplete: () => arp([523, 659, 784, 1047], 130, 220, 0.12, 'square'),
  starEarn: () => arp([1047, 1319, 1568], 70, 110, 0.08, 'sine'),
  victory: () => {
    arp([523, 659, 784, 1047, 1319], 110, 240, 0.12)
    chord([523, 784, 1047], 600, 0.06)
  },
  defeat: () => arp([392, 349, 311, 262], 200, 280, 0.12, 'square'),
}

const MELODY: number[] = [
  293, 349, 440, 392,
  293, 349, 392, 440,
  293, 349, 440, 523,
  440, 392, 349, 293,
]

function musicTick() {
  if (!musicOn) return
  const note = MELODY[musicStep % MELODY.length]
  tone({ freq: note, type: 'triangle', duration: 380, volume: 0.035, attackMs: 30, releaseMs: 200 })
  if (musicStep % 4 === 0) {
    tone({ freq: note / 2, type: 'sine', duration: 700, volume: 0.04, attackMs: 20, releaseMs: 400 })
  }
  musicStep++
  musicTimer = window.setTimeout(musicTick, 480)
}

export function startMusic() {
  if (musicTimer !== null) return
  if (!musicOn) return
  if (!getCtx()) return
  musicTick()
}

export function stopMusic() {
  if (musicTimer !== null) {
    clearTimeout(musicTimer)
    musicTimer = null
  }
}

export function setSoundOn(on: boolean) {
  soundOn = on
}

export function setMusicOn(on: boolean) {
  musicOn = on
  if (!on) stopMusic()
  else startMusic()
}

export function getSoundOn(): boolean {
  return soundOn
}

export function getMusicOn(): boolean {
  return musicOn
}
