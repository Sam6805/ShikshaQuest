import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'
import { apiFetch } from '../services/api'

type QuizListItem = {
  _id: string
  slug: string
  difficulty: string
  xpReward: number
  title: { en: string; hi?: string; mr?: string }
}

export function QuizzesPage() {
  const { token } = useAuth()
  const [items, setItems] = useState<QuizListItem[]>([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    async function run() {
      setBusy(true)
      setError(null)
      try {
        const res = await apiFetch<{ quizzes: QuizListItem[] }>('/quizzes', { token })
        if (!alive) return
        setItems(res.quizzes)
      } catch (e: any) {
        if (!alive) return
        setError(e?.message ?? 'Failed to load quizzes')
      } finally {
        if (alive) setBusy(false)
      }
    }
    void run()
    return () => {
      alive = false
    }
  }, [token])

  return (
    <div className="card p-6">
      <div className="text-2xl font-extrabold tracking-tight">Quizzes</div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        You can attempt quizzes offline. Results sync automatically when internet returns.
      </p>

      {error ? (
        <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900">
          {error}
        </div>
      ) : null}

      <div className="mt-4 grid gap-3">
        {busy ? (
          <div className="text-sm text-slate-600 dark:text-slate-300">Loading…</div>
        ) : null}
        {items.map((x) => (
          <Link
            key={x._id}
            to={`/quizzes/${x.slug}`}
            className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200 transition hover:bg-white dark:bg-slate-950 dark:ring-slate-800 dark:hover:bg-slate-900"
          >
            <div className="font-semibold">{x.title.en}</div>
            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 ring-1 ring-purple-200 dark:bg-purple-950/40 dark:text-purple-200 dark:ring-purple-900">
              +{x.xpReward} XP
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

