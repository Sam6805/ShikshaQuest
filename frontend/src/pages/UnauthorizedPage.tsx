import { Link } from 'react-router-dom'

export function UnauthorizedPage() {
  return (
    <div className="card p-6">
      <div className="text-lg font-extrabold">Access denied</div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Your role doesn’t have permission to view this page.
      </p>
      <div className="mt-4">
        <Link className="btn-primary" to="/dashboard">
          Go to dashboard
        </Link>
      </div>
    </div>
  )
}

