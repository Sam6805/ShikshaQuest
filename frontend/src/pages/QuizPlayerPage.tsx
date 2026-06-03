import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'
import { apiFetch } from '../services/api'
import { enqueue } from '../features/offline/offlineDb'
import { syncOfflineQueue } from '../features/offline/syncClient'
import { useTranslation } from 'react-i18next'

type QuizQ = {
  prompt: { en: string; hi?: string; mr?: string }
  choices: { en: string[]; hi?: string[]; mr?: string[] }
  answerIndex: number
}
type Quiz = { _id: string; slug: string; title: { en: string; hi?: string; mr?: string }; questions: QuizQ[] }

export function QuizPlayerPage() {
  const { token } = useAuth()
  const { i18n } = useTranslation()
  const { quizId } = useParams()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [reward, setReward] = useState<{ xpDelta: number; coinDelta: number } | null>(null)

  useEffect(() => {
    let alive = true
    async function run() {
      if (!quizId) return
      setBusy(true)
      setError(null)
      setDone(false)
      setStep(0)
      setAnswers({})
      setReward(null)
      try {
        const res = await apiFetch<{ quiz: Quiz }>(`/quizzes/${quizId}`, { token })
        if (!alive) return
        setQuiz(res.quiz)
      } catch (e: any) {
        if (!alive) return
        setError(e?.message ?? 'Failed to load quiz')
        setQuiz(null)
      } finally {
        if (alive) setBusy(false)
      }
    }
    void run()
    return () => {
      alive = false
    }
  }, [quizId, token])

  if (busy) {
    return (
      <div className="card p-6">
        <div className="text-sm text-slate-600 dark:text-slate-300">Loading…</div>
      </div>
    )
  }

  if (error || !quiz) {
    return (
      <div className="card p-6">
        <div className="text-lg font-extrabold">Quiz not found</div>
        {error ? (
          <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900">
            {error}
          </div>
        ) : null}
        <div className="mt-3">
          <Link className="btn-primary" to="/quizzes">
            Back to quizzes
          </Link>
        </div>
      </div>
    )
  }

  const q = quiz.questions[step]
  const total = quiz.questions.length
  const selected = q ? answers[step] : undefined

  const score = quiz.questions.reduce((acc, qq) => {
    const idx = quiz.questions.indexOf(qq)
    const a = answers[idx]
    return acc + (a === qq.answerIndex ? 1 : 0)
  }, 0)

  function pick(i: number) {
    if (!q || done) return
    setAnswers((prev) => ({ ...prev, [step]: i }))
  }

  async function finishAndSubmit() {
    setSubmitting(true)
    setReward(null)
    try {
      const answersArr = quiz.questions.map((_qq, idx) => answers[idx] ?? -1)
      if (!navigator.onLine) {
        const offlineAttemptId = `qa_${crypto.randomUUID()}`
        await enqueue({
          itemId: offlineAttemptId,
          type: 'quiz_result',
          payload: { quizSlug: quiz.slug, answers: answersArr, timeSpentSec: 0, offlineAttemptId },
        })
        setReward(null)
      } else {
        const res = await apiFetch<{ ok: true; score: number; total: number; xpDelta: number; coinDelta: number }>(
          `/quizzes/${quiz.slug}/submit`,
          {
            method: 'POST',
            token,
            body: JSON.stringify({ answers: answersArr, timeSpentSec: 0 }),
          },
        )
        setReward({ xpDelta: res.xpDelta, coinDelta: res.coinDelta })
        // opportunistic sync in case there were pending offline items
        void syncOfflineQueue(token)
      }
    } catch (e: any) {
      // if request fails (e.g. flaky network), queue it for later
      const offlineAttemptId = `qa_${crypto.randomUUID()}`
      const answersArr = quiz.questions.map((_qq, idx) => answers[idx] ?? -1)
      await enqueue({
        itemId: offlineAttemptId,
        type: 'quiz_result',
        payload: { quizSlug: quiz.slug, answers: answersArr, timeSpentSec: 0, offlineAttemptId },
      })
      setReward(null)
    } finally {
      setSubmitting(false)
      setDone(true)
    }
  }

  function next() {
    if (done) return
    if (step < total - 1) setStep((s) => s + 1)
    else void finishAndSubmit()
  }

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Quiz</div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight">
              {(quiz.title as any)[i18n.language] || quiz.title.en}
            </div>
          </div>
          <div className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {done ? `Score: ${score}/${total}` : `Q ${step + 1}/${total}`}
          </div>
        </div>

        {!done && q ? (
          <>
            <div className="mt-4 text-sm font-semibold">
              {(q.prompt as any)[i18n.language] || q.prompt.en}
            </div>
            <div className="mt-3 grid gap-2">
              {((q.choices as any)[i18n.language] || q.choices.en).map((c: string, i: number) => {
                const isSelected = selected === i
                const isCorrect = done && i === q.answerIndex
                const isWrong = done && isSelected && i !== q.answerIndex
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => pick(i)}
                    className={[
                      'w-full rounded-xl px-4 py-3 text-left text-sm font-semibold ring-1 transition',
                      isSelected
                        ? 'bg-quest-50 ring-quest-200 dark:bg-slate-900 dark:ring-slate-700'
                        : 'bg-white ring-slate-200 hover:bg-slate-50 dark:bg-slate-950 dark:ring-slate-800 dark:hover:bg-slate-900',
                      isCorrect ? 'bg-emerald-50 ring-emerald-200' : '',
                      isWrong ? 'bg-red-50 ring-red-200' : '',
                    ].join(' ')}
                  >
                    {c}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex justify-end">
              <button className="btn-primary" type="button" onClick={next} disabled={selected === undefined || submitting}>
                {step === total - 1 ? (submitting ? 'Submitting…' : 'Finish') : 'Next'}
              </button>
            </div>
          </>
        ) : (
          <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm ring-1 ring-emerald-200 dark:bg-emerald-950/30 dark:ring-emerald-900">
            Completed! You scored <b>{score}</b> out of <b>{total}</b>.
            {reward ? (
              <>
                {' '}
                Rewards: <b>+{reward.xpDelta} XP</b> and <b>+{reward.coinDelta} coins</b>.
              </>
            ) : (
              <> Rewards will sync when connected.</>
            )}
          </div>
        )}
      </div>

      <div className="card p-6">
        <div className="text-lg font-extrabold">Next</div>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link className="btn-primary" to="/dashboard">
            Go to dashboard
          </Link>
          <Link className="btn-ghost" to="/quizzes">
            More quizzes
          </Link>
        </div>
      </div>
    </div>
  )
}

