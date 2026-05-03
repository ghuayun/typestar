export default function HealthBar({ current, max }: { current: number; max: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className="text-2xl">{i < current ? '❤️' : '🖤'}</span>
      ))}
    </div>
  )
}
