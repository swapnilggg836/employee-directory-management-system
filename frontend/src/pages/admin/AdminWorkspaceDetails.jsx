import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, PauseCircle, PlayCircle } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getWorkspaceDetails, updateWorkspaceStatus } from '../../api/adminApi'
import { extractApiError } from '../../utils/errorUtils'
import { formatDateTime } from '../../utils/dateUtils'
import toast from 'react-hot-toast'

export default function AdminWorkspaceDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [ws, setWs] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  const load = () => {
    setLoading(true)
    getWorkspaceDetails(id)
      .then((res) => setWs(res.data))
      .catch((err) => toast.error(extractApiError(err, 'Workspace not found')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const toggleStatus = async () => {
    if (!ws) return
    const next = ws.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
    setUpdating(true)
    try {
      await updateWorkspaceStatus(ws.id, next)
      toast.success(`Workspace marked ${next}`)
      load()
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update status'))
    } finally {
      setUpdating(false)
    }
  }

  if (loading) return <PortalLayout title="Workspace Details"><LoadingSpinner fullPage /></PortalLayout>
  if (!ws) return <PortalLayout title="Workspace Details"><div className="empty-state"><h3>Workspace not found</h3></div></PortalLayout>

  return (
    <PortalLayout title="Workspace Details">
      <div className="detail-page">
        <div className="detail-header">
          <button type="button" onClick={() => navigate('/admin/workspaces')} className="btn btn-ghost">
            <ArrowLeft size={16} /> Back to Workspaces
          </button>
          <button
            type="button"
            disabled={updating}
            onClick={toggleStatus}
            className={`btn ${ws.status === 'ACTIVE' ? 'btn-danger' : 'btn-primary'}`}
          >
            {ws.status === 'ACTIVE' ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
            {ws.status === 'ACTIVE' ? 'Suspend Workspace' : 'Activate Workspace'}
          </button>
        </div>

        <div className="detail-card">
          <div className="detail-profile">
            <div>
              <h2 className="detail-name">{ws.company_name}</h2>
              <p className="detail-title">{ws.industry} · {ws.company_email}</p>
              <span className={`badge ${ws.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>{ws.status}</span>
            </div>
          </div>
          <div className="detail-grid">
            <div className="detail-item"><div><span className="detail-label">Phone</span><span className="detail-value">{ws.company_phone}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Website</span><span className="detail-value">{ws.website || '—'}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Address</span><span className="detail-value">{ws.address}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Employee Count</span><span className="detail-value">{ws.employee_count} total ({ws.active_employee_count} active, {ws.inactive_employee_count} inactive)</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Owner</span><span className="detail-value">{ws.owner?.full_name} ({ws.owner?.email})</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Registered</span><span className="detail-value">{formatDateTime(ws.created_at)}</span></div></div>
          </div>
        </div>

        <div className="directory-section">
          <div className="directory-header">
            <div>
              <h3 className="section-title">Department Headcount Summary</h3>
              <p className="section-subtitle">Aggregate counts only — private employee records belong exclusively to the workspace</p>
            </div>
          </div>
          <div style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {(ws.department_counts || []).length === 0 ? (
              <p className="text-muted">No employees added to this workspace yet.</p>
            ) : (
              ws.department_counts.map((d) => (
                <div key={d.department} className="department-item">
                  <span className="department-item-name">{d.department}</span>
                  <strong>{d.count} employee(s)</strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  )
}
