import { useCallback, useEffect, useState } from 'react'
import { PauseCircle, PlayCircle, Search } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getWorkspaceOwners, updateUserStatus } from '../../api/adminApi'
import { useDebounce } from '../../hooks/useDebounce'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function AdminUsers() {
  const [owners, setOwners] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const debouncedSearch = useDebounce(search, 350)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getWorkspaceOwners({ search: debouncedSearch || undefined, per_page: 50 })
      setOwners(res.data.items || [])
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load workspace owners'))
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch])

  useEffect(() => { load() }, [load])

  const handleToggle = async (owner) => {
    try {
      await updateUserStatus(owner.id, !owner.is_active)
      toast.success(`Owner account ${!owner.is_active ? 'activated' : 'suspended'}`)
      load()
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update account'))
    }
  }

  return (
    <PortalLayout title="Workspace Owners">
      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Workspace Owner Accounts</h2>
            <p className="section-subtitle">Manage registered company owner access</p>
          </div>
        </div>
        <div className="filters-bar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search owner name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}><LoadingSpinner /></div>
          ) : (
            <table className="emp-table">
              <thead>
                <tr>
                  <th>Owner</th>
                  <th>Company</th>
                  <th>Employees</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {owners.length === 0 ? (
                  <tr><td colSpan={5}><div className="empty-state"><h3>No workspace owners found</h3></div></td></tr>
                ) : (
                  owners.map((o) => (
                    <tr key={o.id} className="emp-row">
                      <td>
                        <strong>{o.full_name}</strong>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{o.email}</div>
                      </td>
                      <td>{o.organization?.company_name || '—'}</td>
                      <td>{o.employee_count}</td>
                      <td>
                        <span className={`badge ${o.is_active ? 'badge-success' : 'badge-danger'}`}>
                          {o.is_active ? 'ACTIVE' : 'SUSPENDED'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleToggle(o)}
                        >
                          {o.is_active ? <PauseCircle size={14} /> : <PlayCircle size={14} />}
                          {o.is_active ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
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
