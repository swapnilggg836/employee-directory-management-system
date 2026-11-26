import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, PauseCircle, PlayCircle, Search } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import ConfirmModal from '../../components/common/ConfirmModal'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getWorkspaces, updateWorkspaceStatus } from '../../api/adminApi'
import { useDebounce } from '../../hooks/useDebounce'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function AdminWorkspaces() {
  const navigate = useNavigate()
  const [workspaces, setWorkspaces] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState({ open: false, workspace: null })
  const [saving, setSaving] = useState(false)
  const debouncedSearch = useDebounce(search, 350)

  const loadWorkspaces = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getWorkspaces({ search: debouncedSearch || undefined, status, per_page: 50 })
      setWorkspaces(res.data.items || [])
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load workspaces'))
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, status])

  useEffect(() => {
    loadWorkspaces()
  }, [loadWorkspaces])

  const handleToggleStatus = async () => {
    const ws = modal.workspace
    if (!ws) return
    const nextStatus = ws.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
    setSaving(true)
    try {
      await updateWorkspaceStatus(ws.id, nextStatus)
      toast.success(`Workspace ${nextStatus === 'ACTIVE' ? 'activated' : 'suspended'}`)
      setModal({ open: false, workspace: null })
      loadWorkspaces()
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update workspace status'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <PortalLayout title="Workspace Management">
      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Registered Company Workspaces</h2>
            <p className="section-subtitle">Activate, suspend, or inspect tenant organizations</p>
          </div>
        </div>

        <div className="filters-bar" style={{ flexWrap: 'wrap' }}>
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search company name, email, or industry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-input"
            style={{ width: 190 }}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
          </select>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}><LoadingSpinner /></div>
          ) : (
            <>
              <table className="emp-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Industry</th>
                    <th>Workspace Owner</th>
                    <th>Employees</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workspaces.length === 0 ? (
                    <tr><td colSpan={6}><div className="empty-state"><h3>No workspaces found</h3></div></td></tr>
                  ) : (
                    workspaces.map((ws) => (
                      <tr key={ws.id} className="emp-row">
                        <td>
                          <strong>{ws.company_name}</strong>
                          <div className="text-muted" style={{ fontSize: '0.8rem' }}>{ws.company_email}</div>
                        </td>
                        <td>{ws.industry}</td>
                        <td>
                          {ws.owner ? (
                            <>
                              <div>{ws.owner.full_name}</div>
                              <div className="text-muted" style={{ fontSize: '0.8rem' }}>{ws.owner.email}</div>
                            </>
                          ) : '—'}
                        </td>
                        <td>{ws.employee_count}</td>
                        <td>
                          <span className={`badge ${ws.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                            {ws.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="action-btn"
                              title="Workspace details"
                              onClick={() => navigate(`/admin/workspaces/${ws.id}`)}
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              className={`action-btn ${ws.status === 'ACTIVE' ? 'action-btn-danger' : ''}`}
                              title={ws.status === 'ACTIVE' ? 'Suspend workspace' : 'Activate workspace'}
                              onClick={() => setModal({ open: true, workspace: ws })}
                            >
                              {ws.status === 'ACTIVE' ? <PauseCircle size={15} /> : <PlayCircle size={15} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="mobile-cards">
                {workspaces.map((ws) => (
                  <div key={ws.id} className="mobile-card">
                    <div className="mobile-card-header">
                      <div className="mobile-card-identity">
                        <div className="mobile-card-name">{ws.company_name}</div>
                        <div className="mobile-card-title">{ws.industry}</div>
                      </div>
                      <span className={`badge ${ws.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                        {ws.status}
                      </span>
                    </div>
                    <div className="mobile-card-body">
                      <div className="mobile-card-info"><span>Owner:</span> {ws.owner?.full_name || '—'}</div>
                      <div className="mobile-card-info"><span>Employees:</span> {ws.employee_count}</div>
                    </div>
                    <div className="mobile-card-actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(`/admin/workspaces/${ws.id}`)}>View</button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setModal({ open: true, workspace: ws })}>
                        {ws.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, workspace: null })}
        onConfirm={handleToggleStatus}
        title={modal.workspace?.status === 'ACTIVE' ? 'Suspend Workspace' : 'Activate Workspace'}
        message={`${modal.workspace?.status === 'ACTIVE' ? 'Suspend' : 'Activate'} ${modal.workspace?.company_name}? All users in this workspace will be affected.`}
        confirmLabel={modal.workspace?.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
        isLoading={saving}
        isDanger={modal.workspace?.status === 'ACTIVE'}
      />
    </PortalLayout>
  )
}
