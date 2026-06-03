import { useTranslation } from 'react-i18next'
import { useOnlineStatus } from '../../features/offline/useOnlineStatus'

export function OfflinePill() {
  const online = useOnlineStatus()
  const { t } = useTranslation()

  return (
    <span
      className={[
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1',
        online
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
          : 'bg-amber-50 text-amber-800 ring-amber-200',
      ].join(' ')}
      aria-live="polite"
    >
      <span className={['h-2 w-2 rounded-full', online ? 'bg-emerald-500' : 'bg-amber-500'].join(' ')} />
      {online ? t('online') : t('offline')}
    </span>
  )
}

