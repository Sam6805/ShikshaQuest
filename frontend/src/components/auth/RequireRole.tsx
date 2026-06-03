import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth, type UserRole } from '../../features/auth/authContext'

export function RequireRole({
  allow,
  redirectTo = '/login',
}: {
  allow: UserRole[]
  redirectTo?: string
}) {
  const { token, user } = useAuth()
  if (!token || !user) return <Navigate to={redirectTo} replace />
  if (!allow.includes(user.role)) return <Navigate to="/unauthorized" replace />
  return <Outlet />
}

