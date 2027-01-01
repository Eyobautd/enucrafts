import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ admin = false }: { admin?: boolean }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <section className="section text-center py-32 text-[#8b7569]">Loading account...</section>
  if (!user) return <Navigate to={admin ? '/admin/login' : '/login'} state={{ from: location.pathname }} replace />
  if (admin && user.role !== 'admin') return <Navigate to="/unauthorized" replace />
  return <Outlet />
}
