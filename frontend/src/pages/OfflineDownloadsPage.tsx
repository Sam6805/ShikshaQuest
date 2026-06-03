import { Link } from 'react-router-dom'

export function OfflineDownloadsPage() {
  return (
    <div className="card p-6">
      <div className="text-2xl font-extrabold tracking-tight">Offline Downloads</div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        This screen will manage lesson packs stored in IndexedDB for offline use.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link className="btn-primary" to="/lessons">
          Browse lessons
        </Link>
        <Link className="btn-ghost" to="/dashboard">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}

