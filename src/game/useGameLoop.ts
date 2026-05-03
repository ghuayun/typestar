import { useEffect, useRef } from 'react'

export function useGameLoop(tick: (deltaMs: number) => void, running: boolean) {
  const lastRef = useRef<number | null>(null)
  const tickRef = useRef(tick)
  tickRef.current = tick

  useEffect(() => {
    if (!running) {
      lastRef.current = null
      return
    }
    let rafId = 0
    const loop = (time: number) => {
      const last = lastRef.current
      const delta = last == null ? 0 : time - last
      lastRef.current = time
      tickRef.current(delta)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [running])
}
