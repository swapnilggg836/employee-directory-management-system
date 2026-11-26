import { Menu, LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import AvatarInitials from '../employees/AvatarInitials'
import toast from 'react-hot-toast'

export default function Navbar({ title, onMenuClick }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    signOut()
    toast.success('Logged out successfully')
    navigate('/signin')
  }

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="hamburger"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>
        <Link to="/" className="navbar-brand-mobile">
          <span className="logo-icon">EH</span>
        </Link>
        <h1 className="navbar-title">{title}</h1>
      </div>
      <div className="navbar-right">
        <span className="user-name">{user?.full_name}</span>
        <AvatarInitials name={user?.full_name} size={36} />
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
