import { Ban, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AccountSuspended() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleReturn = () => {
    signOut()
    navigate('/login')
  }

  return (
    <div className="not-found-page">
      <Ban size={64} color="var(--danger)" />
      <h1 className="not-found-title">Account or Workspace Suspended</h1>
      <p className="not-found-desc">
        {user?.workspace_status === 'SUSPENDED'
          ? 'Your company workspace is currently suspended by the System Administrator.'
          : 'Your login account has been suspended. Please contact your Workspace Owner or System Administrator.'}
      </p>
      <button type="button" onClick={handleReturn} className="btn btn-primary">
        <LogOut size={16} /> Sign Out &amp; Return to Login
      </button>
    </div>
  )
}
