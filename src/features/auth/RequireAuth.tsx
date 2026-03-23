import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { UserRole } from '../../types/auth'
import { useAuth } from './auth.context'

export function RequireAuth({ role, children }: PropsWithChildren<{ role?: UserRole }>) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p>Carregando autenticacao...</p>
  if (!user) return <Navigate to="/login-cliente" state={{ from: location }} replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return <>{children}</>
}
