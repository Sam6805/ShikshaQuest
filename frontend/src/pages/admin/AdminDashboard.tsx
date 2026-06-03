import { Link } from 'react-router-dom'

export function AdminDashboard() {
  return (
    <div className="space-y-4">
      <div className="card p-6">
        <div className="text-2xl font-extrabold tracking-tight">Admin Panel</div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Manage users, lessons, quizzes, achievements, and leaderboards.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="btn-primary" to="/admin/users">
            Users
          </Link>
          <Link className="btn-ghost" to="/admin/content">
            Lessons & Quizzes
          </Link>
          <Link className="btn-ghost" to="/admin/achievements">
            Achievements
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { k: 'Users', v: '312' },
          { k: 'Lessons', v: '84' },
          { k: 'Quizzes', v: '61' },
        ].map((x) => (
          <div key={x.k} className="card p-5">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">{x.k}</div>
            <div className="mt-1 text-3xl font-extrabold">{x.v}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

