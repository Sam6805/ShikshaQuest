import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'
import { apiFetch } from '../services/api'
import { useTranslation } from 'react-i18next'

type LessonListItem = {
  _id: string
  slug: string
  subject: string
  difficulty: string
  title: { en: string; hi?: string; mr?: string }
}

export function LessonsPage() {
  const { token } = useAuth()
  const { i18n } = useTranslation()
  const [items, setItems] = useState<LessonListItem[]>([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    async function run() {
      setBusy(true)
      setError(null)
      try {
        const res = await apiFetch<{ lessons: LessonListItem[] }>('/lessons', { token })
        if (!alive) return
        setItems(res.lessons)
      } catch (e: any) {
        if (!alive) return
        setError(e?.message ?? 'Failed to load lessons')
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
      <div className="text-2xl font-extrabold tracking-tight">Lessons</div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Lessons are cached for offline use after opening/downloading.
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
            to={`/lessons/${x.slug}`}
            className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200 transition hover:bg-white dark:bg-slate-950 dark:ring-slate-800 dark:hover:bg-slate-900"
          >
            <div className="font-semibold">{(x.title as any)[i18n.language] || x.title.en}</div>
            <span className="rounded-full bg-quest-50 px-3 py-1 text-xs font-bold text-quest-800 ring-1 ring-quest-200 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700">
              {x.difficulty}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

