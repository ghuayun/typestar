import { Routes, Route, Link } from 'react-router-dom'
import { useEffect } from 'react'
import Home from './pages/Home'
import WorldSelect from './pages/WorldSelect'
import LevelSelect from './pages/LevelSelect'
import Play from './pages/Play'
import Results from './pages/Results'
import StarShop from './pages/StarShop'
import { useGameStore } from './store/gameStore'
import { setSoundOn, setMusicOn, startMusic } from './audio/audio'

export default function App() {
  const stars = useGameStore(s => s.stars)
  const soundOn = useGameStore(s => s.soundOn)
  const musicOn = useGameStore(s => s.musicOn)
  const setSound = useGameStore(s => s.setSoundOn)
  const setMusic = useGameStore(s => s.setMusicOn)

  useEffect(() => { setSoundOn(soundOn) }, [soundOn])
  useEffect(() => { setMusicOn(musicOn) }, [musicOn])

  useEffect(() => {
    function kick() {
      if (musicOn) startMusic()
    }
    window.addEventListener('pointerdown', kick, { once: true })
    window.addEventListener('keydown', kick, { once: true })
    return () => {
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('keydown', kick)
    }
  }, [musicOn])

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 to-amber-700 text-amber-50">
      <nav className="flex justify-between items-center p-4 border-b border-amber-600">
        <Link to="/" className="text-2xl font-bold">⚔️ TypeStar</Link>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSound(!soundOn)}
            title={soundOn ? 'Mute sound effects' : 'Unmute sound effects'}
            className="text-xl hover:scale-110 transition-transform"
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
          <button
            onClick={() => setMusic(!musicOn)}
            title={musicOn ? 'Stop music' : 'Play music'}
            className="text-xl hover:scale-110 transition-transform"
          >
            {musicOn ? '🎵' : '🎶'}
          </button>
          <Link to="/shop" className="text-xl">⭐ {stars}</Link>
        </div>
      </nav>
      <main className="p-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/worlds" element={<WorldSelect />} />
          <Route path="/world/:worldId" element={<LevelSelect />} />
          <Route path="/play/:levelId" element={<Play />} />
          <Route path="/results/:levelId" element={<Results />} />
          <Route path="/shop" element={<StarShop />} />
        </Routes>
      </main>
    </div>
  )
}
