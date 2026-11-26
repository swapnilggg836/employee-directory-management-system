import { Navigate, Outlet } from 'react-router-dom'
import { getDashboardPath, useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function PublicRoute() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner fullPage />
  if (user) return <Navigate to={getDashboardPath(user)} replace />
  return <Outlet />
}
