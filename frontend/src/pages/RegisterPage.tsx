import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../services/api'

type RegisterResponse = { ok: true }

export function RegisterPage() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const loc = useLocation()
  const redirectTo = useMemo(() => {
    const s = new URLSearchParams(loc.search)
    return s.get('next') ?? '/login'
  }, [loc.search])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'student' | 'teacher'>('student')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await apiFetch<RegisterResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role }),
      })
      nav(redirectTo, { replace: true })
    } catch (err: any) {
      setError(err?.message ?? 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="card p-6">
        <div className="text-2xl font-extrabold">{t('register')}</div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          By default, registration creates a student account. Teachers and admins are managed by admins.
        </p>

        <form className="mt-5 space-y-3" onSubmit={onSubmit}>
          <label className="block">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Name</div>
            <input
              className="mt-1 w-full rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-quest-400 dark:bg-slate-950 dark:ring-slate-800"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </label>

          <label className="block">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email</div>
            <input
              className="mt-1 w-full rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-quest-400 dark:bg-slate-950 dark:ring-slate-800"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              inputMode="email"
              required
            />
          </label>

          <label className="block">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password</div>
            <input
              className="mt-1 w-full rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-quest-400 dark:bg-slate-950 dark:ring-slate-800"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>

          <label className="block">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Role</div>
            <select
              className="mt-1 w-full rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-quest-400 dark:bg-slate-950 dark:ring-slate-800"
              value={role}
              onChange={(e) => setRole(e.target.value as 'student' | 'teacher')}
              required
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </label>

          {error ? (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900">
              {error}
            </div>
          ) : null}

          <button className="btn-primary w-full" type="submit" disabled={busy}>
            {busy ? '...' : t('register')}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">
          Already have an account?{' '}
          <Link className="font-bold text-quest-700 dark:text-quest-300" to="/login">
            {t('login')}
          </Link>
        </div>
      </div>
    </div>
  )
}

