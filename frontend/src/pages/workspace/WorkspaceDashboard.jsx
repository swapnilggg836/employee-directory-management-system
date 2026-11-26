import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Clock, UserCheck, UserPlus, UserX, Users } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import AvatarInitials from '../../components/employees/AvatarInitials'
import { getWorkspaceStats } from '../../api/workspaceApi'
import { extractApiError } from '../../utils/errorUtils'
import { formatDate } from '../../utils/dateUtils'

export default function WorkspaceDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    getWorkspaceStats()
      .then((res) => setStats(res.data))
      .catch((err) => setError(extractApiError(err, 'Failed to load workspace dashboard')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) return <PortalLayout title="Workspace Dashboard"><LoadingSpinner fullPage /></PortalLayout>
  if (error) {
    return (
      <PortalLayout title="Workspace Dashboard">
        <div className="error-state">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={load}>Retry</button>
        </div>
      </PortalLayout>
    )
  }

  const cards = [
    { label: 'Total Employees', value: stats.total_employees, icon: Users, color: 'primary' },
    { label: 'Active Employees', value: stats.active_employees, icon: UserCheck, color: 'success' },
    { label: 'Inactive Employees', value: stats.inactive_employees, icon: UserX, color: 'danger' },
    { label: 'Departments', value: stats.total_departments, icon: Building2, color: 'accent' },
    { label: 'Recently Added', value: stats.recently_added_count, icon: Clock, color: 'primary' },
  ]

  return (
    <PortalLayout title="Workspace Dashboard">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <div key={c.label} className={`stat-card stat-${c.color}`}>
              <div className="stat-icon"><Icon size={22} /></div>
              <div>
                <div className="stat-value">{c.value}</div>
                <div className="stat-label">{c.label}</div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Recently Added Employees</h2>
            <p className="section-subtitle">{stats.organization?.company_name}</p>
          </div>
          <div className="directory-header-actions">
            <Link to="/workspace/employees" className="btn btn-secondary">View Directory</Link>
            <Link to="/workspace/employees/new" className="btn btn-primary">
              <UserPlus size={16} /> Add Employee
            </Link>
          </div>
        </div>

        <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(stats.recent_employees || []).length === 0 ? (
            <div className="empty-state">
              <h3>No employees yet</h3>
              <p>Add your first employee to automatically generate their Employee ID and login account.</p>
              <Link to="/workspace/employees/new" className="btn btn-primary">Add Employee</Link>
            </div>
          ) : (
            stats.recent_employees.map((emp) => (
              <Link
                key={emp.id}
                to={`/workspace/employees/${emp.id}`}
                className="department-item"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <AvatarInitials name={emp.full_name} size={38} />
                  <div>
                    <div className="department-item-name">
                      {emp.full_name} <code style={{ fontSize: '0.75rem', marginLeft: 6 }}>{emp.employee_code}</code>
                    </div>
                    <div className="department-item-desc">
                      {emp.job_title} · {emp.department?.name} · Joined {formatDate(emp.joining_date)}
                    </div>
                  </div>
                </div>
                <span className={`badge ${emp.employment_status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                  {emp.employment_status}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </PortalLayout>
  )
}
