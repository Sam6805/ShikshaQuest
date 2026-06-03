import { Link } from 'react-router-dom'

const games = [
  { id: 'math-maze', title: 'Math Maze', desc: 'Solve quick puzzles to move forward.' },
]

export function GamesPage() {
  return (
    <div className="card p-6">
      <div className="text-2xl font-extrabold tracking-tight">Mini-games</div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Lightweight games designed for small screens and low RAM devices.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {games.map((g) => (
          <Link
            key={g.id}
            to={`/games/${g.id}`}
            className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 transition hover:bg-white dark:bg-slate-950 dark:ring-slate-800 dark:hover:bg-slate-900"
          >
            <div className="text-lg font-extrabold">{g.title}</div>
            <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">{g.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}

