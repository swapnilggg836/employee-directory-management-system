import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, CheckCircle2, PauseCircle, ShieldCheck, UserCheck, Users } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getAdminStats, getAuditLogs, getWorkspaces } from '../../api/adminApi'
import { extractApiError } from '../../utils/errorUtils'
import { formatDateTime } from '../../utils/dateUtils'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [recentWorkspaces, setRecentWorkspaces] = useState([])
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [sRes, wRes, lRes] = await Promise.all([
        getAdminStats(),
        getWorkspaces({ page: 1, per_page: 5 }),
        getAuditLogs({ page: 1, per_page: 6 }),
      ])
      setStats(sRes.data)
      setRecentWorkspaces(wRes.data.items || [])
      setRecentLogs(lRes.data.items || [])
    } catch (err) {
      setError(extractApiError(err, 'Failed to load platform analytics'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  if (loading) return <PortalLayout title="Admin Dashboard"><LoadingSpinner fullPage /></PortalLayout>
  if (error) {
    return (
      <PortalLayout title="Admin Dashboard">
        <div className="error-state">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={loadData}>Retry</button>
        </div>
      </PortalLayout>
    )
  }

  const cards = [
    { label: 'Total Workspaces', value: stats.total_workspaces, icon: Building2, color: 'primary' },
    { label: 'Active Workspaces', value: stats.active_workspaces, icon: CheckCircle2, color: 'success' },
    { label: 'Suspended Workspaces', value: stats.suspended_workspaces, icon: PauseCircle, color: 'danger' },
    { label: 'Workspace Owners', value: stats.total_workspace_owners, icon: UserCheck, color: 'accent' },
    { label: 'Total Employees', value: stats.total_employees, icon: Users, color: 'primary' },
    { label: 'Registered Users', value: stats.total_registered_users, icon: ShieldCheck, color: 'success' },
  ]

  return (
    <PortalLayout title="System Admin Dashboard">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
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

      <div className="grid-2">
        <section className="directory-section">
          <div className="directory-header">
            <h2 className="section-title">Recent Workspaces</h2>
            <Link to="/admin/workspaces" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recentWorkspaces.length === 0 ? (
              <p className="text-muted">No workspaces registered yet.</p>
            ) : (
              recentWorkspaces.map((ws) => (
                <div key={ws.id} className="department-item">
                  <div>
                    <Link to={`/admin/workspaces/${ws.id}`} className="department-item-name" style={{ color: 'var(--primary-dark)' }}>
                      {ws.company_name}
                    </Link>
                    <div className="department-item-desc">
                      {ws.industry} · {ws.employee_count} employees
                    </div>
                  </div>
                  <span className={`badge ${ws.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                    {ws.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="directory-section">
          <div className="directory-header">
            <h2 className="section-title">Recent Audit Activity</h2>
            <Link to="/admin/audit-logs" className="btn btn-secondary btn-sm">All Logs</Link>
          </div>
          <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recentLogs.length === 0 ? (
              <p className="text-muted">No audit activity recorded.</p>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="department-item">
                  <div>
                    <div className="department-item-name">{log.action}</div>
                    <div className="department-item-desc">{log.description}</div>
                  </div>
                  <span className="text-muted" style={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                    {formatDateTime(log.created_at)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </PortalLayout>
  )
}
