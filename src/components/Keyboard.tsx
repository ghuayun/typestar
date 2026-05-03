/**
 * Virtual keyboard that highlights the next key Justin should press,
 * color-coded by which finger should press it (standard touch-typing fingering).
 */

type Finger = 'LP' | 'LR' | 'LM' | 'LI' | 'RI' | 'RM' | 'RR' | 'RP' | 'TH'

const FINGER_OF: Record<string, Finger> = {
  // Left pinky
  q: 'LP', a: 'LP', z: 'LP',
  // Left ring
  w: 'LR', s: 'LR', x: 'LR',
  // Left middle
  e: 'LM', d: 'LM', c: 'LM',
  // Left index
  r: 'LI', t: 'LI', f: 'LI', g: 'LI', v: 'LI', b: 'LI',
  // Right index
  y: 'RI', u: 'RI', h: 'RI', j: 'RI', n: 'RI', m: 'RI',
  // Right middle
  i: 'RM', k: 'RM', ',': 'RM',
  // Right ring
  o: 'RR', l: 'RR', '.': 'RR',
  // Right pinky
  p: 'RP', ';': 'RP', "'": 'RP', '/': 'RP',
  // Thumbs
  ' ': 'TH',
}

const FINGER_BG: Record<Finger, string> = {
  LP: 'bg-red-200/30',
  LR: 'bg-orange-200/30',
  LM: 'bg-yellow-200/30',
  LI: 'bg-green-200/30',
  RI: 'bg-blue-200/30',
  RM: 'bg-indigo-200/30',
  RR: 'bg-purple-200/30',
  RP: 'bg-pink-200/30',
  TH: 'bg-amber-100/20',
}

const FINGER_HIGHLIGHT: Record<Finger, string> = {
  LP: 'bg-red-400 text-red-950',
  LR: 'bg-orange-400 text-orange-950',
  LM: 'bg-yellow-400 text-yellow-950',
  LI: 'bg-green-400 text-green-950',
  RI: 'bg-blue-400 text-blue-950',
  RM: 'bg-indigo-400 text-indigo-950',
  RR: 'bg-purple-400 text-purple-950',
  RP: 'bg-pink-400 text-pink-950',
  TH: 'bg-amber-300 text-amber-950',
}

const FINGER_LABEL: Record<Finger, string> = {
  LP: 'L pinky', LR: 'L ring', LM: 'L middle', LI: 'L index',
  RI: 'R index', RM: 'R middle', RR: 'R ring', RP: 'R pinky',
  TH: 'thumb',
}

const FINGER_SHORT: Record<Finger, string> = {
  LP: 'L4', LR: 'L3', LM: 'L2', LI: 'L1',
  RI: 'R1', RM: 'R2', RR: 'R3', RP: 'R4',
  TH: '👍',
}

const ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
]

export function fingerForChar(ch: string): Finger | null {
  if (!ch) return null
  return FINGER_OF[ch.toLowerCase()] ?? null
}

export default function Keyboard({ nextChar }: { nextChar: string | null }) {
  const lower = nextChar ? nextChar.toLowerCase() : null
  const targetFinger = lower ? fingerForChar(lower) : null

  function keyClass(k: string): string {
    const finger = FINGER_OF[k]
    const base = 'flex flex-col items-center justify-center rounded-lg font-mono font-bold select-none transition-all gap-0.5'
    const size = 'w-14 h-14'
    if (lower === k) {
      return `${base} ${size} ${FINGER_HIGHLIGHT[finger]} scale-110 ring-4 ring-white shadow-lg`
    }
    return `${base} ${size} ${FINGER_BG[finger]} text-amber-50/80`
  }

  const spaceFinger: Finger = 'TH'
  const spaceClass = lower === ' '
    ? `flex items-center justify-center rounded-lg font-mono font-bold select-none transition-all h-14 text-lg gap-2 ${FINGER_HIGHLIGHT[spaceFinger]} scale-105 ring-4 ring-white shadow-lg`
    : `flex items-center justify-center rounded-lg font-mono font-bold select-none transition-all h-14 text-lg gap-2 ${FINGER_BG[spaceFinger]} text-amber-50/80`

  return (
    <div className="bg-amber-950/40 rounded-lg p-4 border border-amber-800/40">
      <div className="flex flex-col items-center gap-2">
        {ROWS.map((row, idx) => (
          <div
            key={idx}
            className="flex gap-2"
            style={{ marginLeft: `${idx * 22}px` }}
          >
            {row.map(k => (
              <div key={k} className={keyClass(k)}>
                <span className="text-2xl uppercase leading-none">{k}</span>
                <span className="text-[10px] font-semibold opacity-80 leading-none">{FINGER_SHORT[FINGER_OF[k]]}</span>
              </div>
            ))}
          </div>
        ))}
        <div className="flex gap-2 mt-2 w-full px-20">
          <div className={spaceClass} style={{ flex: 1 }}>
            <span>space</span>
            <span className="text-xs opacity-80">👍 thumb</span>
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-3 text-[10px] text-amber-200/70 mt-3 flex-wrap">
        <span>1 = index</span>
        <span>2 = middle</span>
        <span>3 = ring</span>
        <span>4 = pinky</span>
      </div>
      {targetFinger && (
        <div className="text-center text-base text-amber-200/90 mt-2">
          next: <span className="font-bold text-amber-100">{FINGER_LABEL[targetFinger]}</span>
        </div>
      )}
    </div>
  )
}
