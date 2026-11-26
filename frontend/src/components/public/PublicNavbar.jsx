import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut } from 'lucide-react'
import { getDashboardPath, useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function PublicNavbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    signOut()
    setMenuOpen(false)
    toast.success('Signed out')
    navigate('/login')
  }

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/features', label: 'Features' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  return (
    <header className="pub-navbar">
      <div className="pub-navbar-inner">
        <div className="pub-nav-left">
          <Link to="/" className="pub-brand" onClick={() => setMenuOpen(false)}>
            <span className="logo-icon">EH</span>
            <span>EmployeeHub</span>
          </Link>
          <nav className="pub-links" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `pub-link ${isActive ? 'pub-link-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pub-nav-right">
          {user ? (
            <>
              <Link to={getDashboardPath(user)} className="btn btn-primary">
                Go to Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-secondary">
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
              <Link to="/workspace/signup" className="btn btn-primary">
                Create Workspace
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="pub-mobile-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={`pub-mobile-menu ${menuOpen ? 'open' : ''}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `pub-link ${isActive ? 'pub-link-active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
        <div className="pub-mobile-actions">
          {user ? (
            <>
              <Link
                to={getDashboardPath(user)}
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/workspace/signup"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMenuOpen(false)}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
