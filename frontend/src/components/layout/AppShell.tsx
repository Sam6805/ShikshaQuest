import React from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { OfflinePill } from './OfflinePill'
import { LanguageSwitcher } from './LanguageSwitcher'
import { useAuth } from '../../features/auth/authContext'
import { useTheme } from '../../app/providers/ThemeProvider'
import { useEffect } from 'react'
import { syncOfflineQueue } from '../../features/offline/syncClient'

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-xl px-3 py-2 text-sm font-semibold transition',
          isActive
            ? 'bg-quest-600 text-white'
            : 'text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-slate-50/10',
        ].join(' ')
      }
    >
      {label}
    </NavLink>
  )
}

export function AppShell() {
  const { t } = useTranslation()
  const { user, token, logout } = useAuth()
  const { theme, toggle } = useTheme()

  useEffect(() => {
    // fire-and-forget best-effort sync when coming online
    const on = () => void syncOfflineQueue(token)
    window.addEventListener('online', on)
    if (navigator.onLine) void syncOfflineQueue(token)
    return () => window.removeEventListener('online', on)
  }, [token])

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-quest-600 text-white shadow-card">
                Q
              </div>
              <div className="leading-tight">
                <div className="text-sm font-extrabold tracking-tight">{t('appName')}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{t('tagline')}</div>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <OfflinePill />
            <LanguageSwitcher />
            <button className="btn-ghost" type="button" onClick={toggle} aria-label={t('darkMode')}>
              {theme === 'dark' ? '☾' : '☀'}
            </button>
            {user ? (
              <button className="btn-primary" type="button" onClick={logout}>
                {t('logout')}
              </button>
            ) : (
              <Link className="btn-primary" to="/login">
                {t('login')}
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 md:grid-cols-[260px_1fr]">
        <aside className="card p-3">
          <div className="mb-3 rounded-xl bg-quest-50 p-3 ring-1 ring-quest-200 dark:bg-slate-900 dark:ring-slate-800">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t('welcome', { name: user?.name ?? 'Explorer' })}</div>
            <div className="mt-1 text-sm font-bold">
              {user ? t(`role_${user.role}`) : 'Guest'}
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <NavItem to="/dashboard" label={t('nav_dashboard')} />
            <NavItem to="/lessons" label={t('nav_lessons')} />
            <NavItem to="/quizzes" label={t('nav_quizzes')} />
            <NavItem to="/games" label={t('nav_games')} />
            <NavItem to="/analytics" label={t('nav_analytics')} />
            <NavItem to="/admin" label={t('nav_admin')} />
            <NavItem to="/settings" label={t('settings')} />
          </nav>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

