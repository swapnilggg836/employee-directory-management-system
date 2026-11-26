import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function RoleProtectedRoute({ allowedRoles = [] }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingSpinner fullPage />
  if (!user) return <Navigate to="/login" replace />
  if (!user.is_active || user.workspace_status === 'SUSPENDED') {
    return <Navigate to="/suspended" replace />
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  if (
    user.role === 'EMPLOYEE' &&
    user.must_change_password &&
    location.pathname !== '/employee/change-password'
  ) {
    return <Navigate to="/employee/change-password" replace />
  }

  return <Outlet />
}
