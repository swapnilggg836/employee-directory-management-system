import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Building2, LogOut, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Sidebar({ isOpen, onClose, onOpenDepartments }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    signOut()
    toast.success('Logged out successfully')
    navigate('/signin')
  }

  const isEmployeesRoute = location.pathname.startsWith('/employees')

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-logo">
          <div className="logo-icon">EH</div>
          <span className="logo-text">EmployeeHub</span>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            onClick={onClose}
          >
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink
            to="/employees/new"
            className={`nav-link ${isEmployeesRoute ? 'nav-link-active' : ''}`}
            onClick={onClose}
          >
            <Users size={18} /> Employees
          </NavLink>
          <button
            type="button"
            className="nav-link"
            onClick={() => {
              onClose()
              onOpenDepartments?.()
            }}
          >
            <Building2 size={18} /> Departments
          </button>
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="nav-link nav-logout" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
    </>
  )
}
