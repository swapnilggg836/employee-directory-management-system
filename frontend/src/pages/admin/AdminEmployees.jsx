import { useCallback, useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getPlatformEmployees, getWorkspaces } from '../../api/adminApi'
import { getDepartments } from '../../api/departmentApi'
import { useDebounce } from '../../hooks/useDebounce'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function AdminEmployees() {
  const [employees, setEmployees] = useState([])
  const [workspaces, setWorkspaces] = useState([])
  const [departments, setDepartments] = useState([])
  const [search, setSearch] = useState('')
  const [workspaceId, setWorkspaceId] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [loading, setLoading] = useState(true)
  const debouncedSearch = useDebounce(search, 350)

  useEffect(() => {
    Promise.all([getWorkspaces({ per_page: 100 }), getDepartments()])
      .then(([wRes, dRes]) => {
        setWorkspaces(wRes.data.items || [])
        setDepartments(dRes.data || [])
      })
      .catch(() => {})
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPlatformEmployees({
        search: debouncedSearch || undefined,
        workspace_id: workspaceId || undefined,
        department_id: departmentId || undefined,
        per_page: 50,
      })
      setEmployees(res.data.items || [])
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load platform employees'))
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, workspaceId, departmentId])

  useEffect(() => { load() }, [load])

  return (
    <PortalLayout title="Platform Employee Overview">
      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Read-Only Platform Directory</h2>
            <p className="section-subtitle">Cross-workspace search and statistical overview</p>
          </div>
        </div>
        <div className="filters-panel">
          <div className="search-box" style={{ minWidth: 220 }}>
            <Search size={16} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search name, email, or EMP ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="form-input filter-select" value={workspaceId} onChange={(e) => setWorkspaceId(e.target.value)}>
            <option value="">All Companies</option>
            {workspaces.map((w) => <option key={w.id} value={w.id}>{w.company_name}</option>)}
          </select>
          <select className="form-input filter-select" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}><LoadingSpinner /></div>
          ) : (
            <table className="emp-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Company</th>
                  <th>Department</th>
                  <th>Job Title</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr><td colSpan={6}><div className="empty-state"><h3>No matching employees</h3></div></td></tr>
                ) : (
                  employees.map((e) => (
                    <tr key={e.id} className="emp-row">
                      <td><code>{e.employee_code}</code></td>
                      <td>
                        <strong>{e.full_name}</strong>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{e.email}</div>
                      </td>
                      <td>{e.company_name}</td>
                      <td><span className="dept-badge">{e.department?.name}</span></td>
                      <td>{e.job_title}</td>
                      <td>
                        <span className={`badge ${e.employment_status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                          {e.employment_status}
                        </span>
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
