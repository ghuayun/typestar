import { useGameStore } from '../store/gameStore'
import { MILESTONES } from '../data/milestones'

export default function StarShop() {
  const stars = useGameStore(s => s.stars)
  const redemptions = useGameStore(s => s.redemptions)
  const redeem = useGameStore(s => s.redeemStars)

  function handleRedeem(starCost: number, cash: number) {
    const ok = window.confirm(`Show this to Dad: redeem ${starCost} stars for $${cash.toFixed(2)}?`)
    if (ok) {
      redeem(starCost, cash)
      alert('Stars redeemed! Show this screen to Dad to collect your reward.')
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">⭐ Star Shop</h2>
      <p>You have <span className="text-yellow-300 font-bold">{stars}</span> stars.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {MILESTONES.map(m => {
          const can = stars >= m.stars
          return (
            <div key={m.stars} className={`p-6 rounded-lg ${can ? 'bg-amber-700' : 'bg-amber-950 opacity-60'}`}>
              <div className="text-3xl font-bold">{m.label}</div>
              <div className="my-2">{m.stars} ⭐</div>
              <button
                disabled={!can}
                onClick={() => handleRedeem(m.stars, m.cashValue)}
                className="bg-amber-500 text-amber-950 px-4 py-2 rounded font-bold disabled:cursor-not-allowed"
              >
                Redeem
              </button>
            </div>
          )
        })}
      </div>
      <div>
        <h3 className="text-2xl font-bold mt-8">Redemption History</h3>
        {redemptions.length === 0 && <p>No redemptions yet.</p>}
        <ul className="space-y-2">
          {redemptions.map((r, i) => (
            <li key={i} className="bg-amber-800 p-3 rounded">
              {new Date(r.date).toLocaleDateString()} — {r.starsSpent} ⭐ → ${r.cashValue.toFixed(2)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
