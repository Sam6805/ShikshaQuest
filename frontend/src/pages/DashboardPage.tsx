import { Navigate } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'

export function DashboardPage() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'teacher') return <Navigate to="/teacher" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return <Navigate to="/student" replace />
}

