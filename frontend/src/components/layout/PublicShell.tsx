import React from 'react'
import { Link, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../app/providers/ThemeProvider'
import { LanguageSwitcher } from './LanguageSwitcher'

export function PublicShell() {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex flex-col">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-quest-600 text-lg text-white shadow">
              🚀
            </div>
            <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t('appName')}
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button
              className="btn-ghost px-2 py-2 text-base"
              onClick={toggle}
              aria-label={t('darkMode')}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-500">
        STEMQuest · Made with ❤️ for rural India
      </footer>
    </div>
  )
}
