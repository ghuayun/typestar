import { Link } from 'react-router-dom'
export default function Home() {
  return (
    <div className="text-center space-y-6 mt-12">
      <h1 className="text-5xl font-bold">⚔️ TypeStar</h1>
      <p className="text-xl">A typing quest for brave knights!</p>
      <Link to="/worlds" className="inline-block bg-amber-500 text-amber-950 px-8 py-3 rounded-lg text-xl font-bold hover:bg-amber-400">
        Start Quest
      </Link>
    </div>
  )
}
