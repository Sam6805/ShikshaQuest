import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'
import { apiFetch } from '../services/api'
import { useTranslation } from 'react-i18next'

type Lesson = {
  _id: string
  slug: string
  title: { en: string; hi?: string; mr?: string }
  body: { en: string; hi?: string; mr?: string }
  quizId?: { slug?: string } | null
}

export function LessonPlayerPage() {
  const { token } = useAuth()
  const { i18n } = useTranslation()
  const { lessonId } = useParams()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    async function run() {
      if (!lessonId) return
      setBusy(true)
      setError(null)
      try {
        const res = await apiFetch<{ lesson: Lesson }>(`/lessons/${lessonId}`, { token })
        if (!alive) return
        setLesson(res.lesson)
      } catch (e: any) {
        if (!alive) return
        setError(e?.message ?? 'Failed to load lesson')
        setLesson(null)
      } finally {
        if (alive) setBusy(false)
      }
    }
    void run()
    return () => {
      alive = false
    }
  }, [lessonId, token])

  const quizSlug = useMemo(() => {
    const q: any = lesson?.quizId
    return q?.slug ?? null
  }, [lesson])

  if (busy) {
    return (
      <div className="card p-6">
        <div className="text-sm text-slate-600 dark:text-slate-300">Loading…</div>
      </div>
    )
  }

  if (error || !lesson) {
    return (
      <div className="card p-6">
        <div className="text-lg font-extrabold">Lesson not found</div>
        {error ? (
          <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900">
            {error}
          </div>
        ) : null}
        <div className="mt-3">
          <Link className="btn-primary" to="/lessons">
            Back to lessons
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <div className="text-2xl font-extrabold tracking-tight">
          {(lesson.title as any)[i18n.language] || lesson.title.en}
        </div>
        <div className="mt-4 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
          {(lesson.body as any)[i18n.language] || lesson.body.en}
        </div>
      </div>

      <div className="card p-6">
        <div className="text-lg font-extrabold">Next</div>
        <div className="mt-3 flex flex-wrap gap-3">
          {quizSlug ? (
            <Link className="btn-primary" to={`/quizzes/${quizSlug}`}>
              Take quiz
            </Link>
          ) : null}
          <Link className="btn-ghost" to="/lessons">
            Browse more lessons
          </Link>
        </div>
      </div>
    </div>
  )
}

