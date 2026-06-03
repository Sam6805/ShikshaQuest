import { useTranslation } from 'react-i18next'
import { useTheme } from '../app/providers/ThemeProvider'

export function SettingsPage() {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()

  return (
    <div className="card p-6">
      <div className="text-2xl font-extrabold tracking-tight">{t('settings')}</div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
        <div>
          <div className="text-sm font-bold">{t('darkMode')}</div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Optimized contrast for readability.
          </div>
        </div>
        <button className="btn-primary" type="button" onClick={toggle}>
          {theme === 'dark' ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  )
}

