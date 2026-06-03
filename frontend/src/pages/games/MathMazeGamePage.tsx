import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

type Challenge = { a: number; b: number; op: '+' | '-' }

function makeChallenge(level: number): Challenge {
  const max = level < 4 ? 10 : level < 7 ? 20 : 50
  const a = 1 + Math.floor(Math.random() * max)
  const b = 1 + Math.floor(Math.random() * max)
  const op: Challenge['op'] = Math.random() > 0.5 ? '+' : '-'
  return { a, b, op }
}

export function MathMazeGamePage() {
  const [level, setLevel] = useState(1)
  const [coins, setCoins] = useState(0)
  const [lives, setLives] = useState(3)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)

  const challenge = useMemo(() => makeChallenge(level), [level])
  const answer = challenge.op === '+' ? challenge.a + challenge.b : challenge.a - challenge.b

  function submit() {
    const n = Number(input)
    if (!Number.isFinite(n)) return
    if (n === answer) {
      setCoins((c) => c + 2)
      setLevel((lv) => lv + 1)
      setFeedback('Correct! +2 coins')
      setInput('')
    } else {
      setLives((x) => x - 1)
      setFeedback('Oops! Try again')
    }
  }

  const gameOver = lives <= 0

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Mini-game</div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight">Math Maze</div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-purple-50 px-3 py-1 text-purple-700 ring-1 ring-purple-200 dark:bg-purple-950/40 dark:text-purple-200 dark:ring-purple-900">
              Level {level}
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900">
              Coins {coins}
            </span>
            <span className="rounded-full bg-red-50 px-3 py-1 text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900">
              Lives {lives}
            </span>
          </div>
        </div>

        {gameOver ? (
          <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
            Game over. You reached <b>level {level}</b> and earned <b>{coins}</b> coins.
          </div>
        ) : (
          <div className="mt-4">
            <div className="text-sm font-semibold">
              Solve to move forward: {challenge.a} {challenge.op} {challenge.b} = ?
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                className="w-40 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-quest-400 dark:bg-slate-950 dark:ring-slate-800"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                inputMode="numeric"
                aria-label="Answer"
              />
              <button className="btn-primary" type="button" onClick={submit} disabled={!input.trim()}>
                Move
              </button>
            </div>
            {feedback ? (
              <div className="mt-3 text-sm text-slate-600 dark:text-slate-300">{feedback}</div>
            ) : null}
          </div>
        )}
      </div>

      <div className="card p-6">
        <div className="text-lg font-extrabold">Next</div>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link className="btn-primary" to="/dashboard">
            Back to dashboard
          </Link>
          <Link className="btn-ghost" to="/games">
            More games
          </Link>
        </div>
      </div>
    </div>
  )
}

