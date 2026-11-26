import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  UserCheck,
  UserCircle,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AvatarInitials from '../employees/AvatarInitials'
import toast from 'react-hot-toast'

const NAV_CONFIG = {
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/workspaces', label: 'Workspaces', icon: Building2 },
    { to: '/admin/users', label: 'Workspace Owners', icon: UserCheck },
    { to: '/admin/employees', label: 'Employees', icon: Users },
    { to: '/admin/departments', label: 'Departments', icon: Building2 },
    { to: '/admin/audit-logs', label: 'Activity Logs', icon: Activity },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  WORKSPACE_OWNER: [
    { to: '/workspace/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/workspace/employees', label: 'Employee Directory', icon: Users },
    { to: '/workspace/employees/new', label: 'Add Employee', icon: UserPlus },
    { to: '/workspace/departments', label: 'Departments', icon: Building2 },
    { to: '/workspace/accounts', label: 'Employee Accounts', icon: KeyRound },
    { to: '/workspace/reports', label: 'Reports', icon: BarChart3 },
    { to: '/workspace/settings', label: 'Workspace Settings', icon: Settings },
    { to: '/workspace/profile', label: 'My Profile', icon: UserCircle },
  ],
  EMPLOYEE: [
    { to: '/employee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/employee/profile', label: 'My Profile', icon: UserCircle },
    { to: '/employee/department', label: 'My Department', icon: Building2 },
    { to: '/employee/change-password', label: 'Change Password', icon: KeyRound },
  ],
}

const ROLE_LABELS = {
  ADMIN: 'System Admin',
  WORKSPACE_OWNER: 'Workspace Owner',
  EMPLOYEE: 'Employee',
}

export default function PortalLayout({ title, children }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const role = user?.role || 'EMPLOYEE'
  const links = NAV_CONFIG[role] || []

  const handleLogout = () => {
    signOut()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <div className="layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`} aria-label="Portal sidebar">
        <div className="sidebar-logo">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
            <div className="logo-icon">EH</div>
            <span className="logo-text">EmployeeHub</span>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '0.85rem 1rem 0.25rem' }}>
          <span className="dept-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Shield size={12} /> {ROLE_LABELS[role] || role}
          </span>
          {user?.company_name && (
            <div
              style={{
                marginTop: '0.45rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--text)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user.company_name}
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {links.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to.endsWith('/dashboard') || item.to === '/workspace/employees'}
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={17} /> {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="nav-link nav-logout" onClick={handleLogout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="navbar">
          <div className="navbar-left">
            <button
              type="button"
              className="hamburger"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="navbar-title">{title}</h1>
            </div>
          </div>

          <div className="navbar-right" style={{ position: 'relative' }}>
            {user?.workspace_status && (
              <span className={`badge ${user.workspace_status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                {user.workspace_status}
              </span>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => toast.success('No unread security alerts')}
            >
              <Bell size={18} />
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.25rem 0.5rem' }}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <AvatarInitials name={user?.full_name} size={34} />
              <span className="user-name">{user?.full_name}</span>
            </button>
            {menuOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '110%',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-md)',
                  minWidth: 190,
                  padding: '0.5rem',
                  zIndex: 80,
                }}
              >
                <div style={{ padding: '0.4rem 0.65rem', fontSize: '0.78rem', color: 'var(--muted)' }}>
                  {user?.email}
                </div>
                {role === 'WORKSPACE_OWNER' && (
                  <Link
                    to="/workspace/profile"
                    className="nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    <UserCircle size={15} /> My Profile
                  </Link>
                )}
                {role === 'EMPLOYEE' && (
                  <Link
                    to="/employee/profile"
                    className="nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    <UserCircle size={15} /> My Profile
                  </Link>
                )}
                <button type="button" className="nav-link nav-logout" onClick={handleLogout}>
                  <LogOut size={15} /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  )
}
