import { Link } from 'react-router-dom'
import { ShieldAlert, Home } from 'lucide-react'
import { getDashboardPath, useAuth } from '../../context/AuthContext'

export default function Unauthorized() {
  const { user } = useAuth()
  const target = user ? getDashboardPath(user) : '/login'

  return (
    <div className="not-found-page">
      <ShieldAlert size={64} color="var(--danger)" />
      <h1 className="not-found-code" style={{ color: 'var(--danger)' }}>403</h1>
      <h2 className="not-found-title">Access Denied</h2>
      <p className="not-found-desc">
        You do not have permission to access this role portal or resource.
      </p>
      <Link to={target} className="btn btn-primary">
        <Home size={16} /> Return to My Portal
      </Link>
    </div>
  )
}
