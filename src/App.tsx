import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import WorldSelect from './pages/WorldSelect'
import LevelSelect from './pages/LevelSelect'
import Play from './pages/Play'
import Results from './pages/Results'
import StarShop from './pages/StarShop'
import { useGameStore } from './store/gameStore'

export default function App() {
  const stars = useGameStore(s => s.stars)
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 to-amber-700 text-amber-50">
      <nav className="flex justify-between items-center p-4 border-b border-amber-600">
        <Link to="/" className="text-2xl font-bold">⚔️ TypeStar</Link>
        <Link to="/shop" className="text-xl">⭐ {stars}</Link>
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
