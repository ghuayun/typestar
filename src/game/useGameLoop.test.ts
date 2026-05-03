import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGameLoop } from './useGameLoop'

describe('useGameLoop', () => {
  it('calls tick on each animation frame', async () => {
    const tick = vi.fn()
    let raf: FrameRequestCallback | null = null
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { raf = cb; return 1 })
    vi.stubGlobal('cancelAnimationFrame', () => {})

    renderHook(() => useGameLoop(tick, true))
    act(() => { raf!(16) })
    act(() => { raf!(32) })

    expect(tick).toHaveBeenCalledTimes(2)
    vi.unstubAllGlobals()
  })

  it('does not tick when paused', () => {
    const tick = vi.fn()
    vi.stubGlobal('requestAnimationFrame', () => 0)
    renderHook(() => useGameLoop(tick, false))
    expect(tick).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
