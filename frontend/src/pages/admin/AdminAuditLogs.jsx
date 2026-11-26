import { useEffect, useState } from 'react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getAuditLogs } from '../../api/adminApi'
import { formatDateTime } from '../../utils/dateUtils'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAuditLogs({ per_page: 50 })
      .then((res) => setLogs(res.data.items || []))
      .catch((err) => toast.error(extractApiError(err, 'Failed to load audit logs')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PortalLayout title="Activity & Audit Logs">
      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Platform Audit Trail</h2>
            <p className="section-subtitle">Workspace registrations, status changes, and administrative actions</p>
          </div>
        </div>
        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}><LoadingSpinner /></div>
          ) : (
            <table className="emp-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Description</th>
                  <th>Actor</th>
                  <th>Workspace</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr><td colSpan={5}><div className="empty-state"><h3>No audit logs yet</h3></div></td></tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id} className="emp-row">
                      <td><span className="dept-badge">{l.action}</span></td>
                      <td>{l.description}</td>
                      <td>{l.actor_email || l.actor_name}</td>
                      <td>{l.company_name || 'Platform'}</td>
                      <td className="text-muted">{formatDateTime(l.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </PortalLayout>
  )
}
