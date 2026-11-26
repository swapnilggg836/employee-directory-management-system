import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import AvatarInitials from '../../components/employees/AvatarInitials'
import ConfirmModal from '../../components/common/ConfirmModal'
import SkeletonRow from '../../components/common/SkeletonRow'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import {
  deleteEmployee,
  exportEmployees,
  getEmployees,
  updateEmployeeStatus,
} from '../../api/workspaceApi'
import { getDepartments } from '../../api/departmentApi'
import { useDebounce } from '../../hooks/useDebounce'
import { downloadBlob } from '../../utils/csvUtils'
import { formatDate } from '../../utils/dateUtils'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function WorkspaceEmployees() {
  const navigate = useNavigate()
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0, total_pages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('full_name')
  const [order, setOrder] = useState('asc')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [filtersOpen, setFiltersOpen] = useState(true)

  const [deleteModal, setDeleteModal] = useState({ open: false, employee: null })
  const [statusModal, setStatusModal] = useState({ open: false, employee: null })
  const [actionLoading, setActionLoading] = useState(false)
  const [exporting, setExporting] = useState(false)

  const debouncedSearch = useDebounce(search, 350)

  const buildParams = useCallback(() => {
    const params = { page, per_page: perPage, sort_by: sortBy, order }
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
    if (deptFilter) params.department_id = deptFilter
    if (statusFilter !== 'all') params.status = statusFilter
    if (dateFrom) params.joining_date_from = dateFrom
    if (dateTo) params.joining_date_to = dateTo
    return params
  }, [page, perPage, sortBy, order, debouncedSearch, deptFilter, statusFilter, dateFrom, dateTo])

  const loadEmployees = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getEmployees(buildParams())
      setEmployees(res.data.items || [])
      setPagination({
        page: res.data.page,
        per_page: res.data.per_page,
        total: res.data.total,
        total_pages: Math.max(1, res.data.total_pages || 1),
      })
    } catch (err) {
      setError(extractApiError(err, 'Failed to load employees'))
    } finally {
      setLoading(false)
    }
  }, [buildParams])

  useEffect(() => {
    getDepartments().then((r) => setDepartments(r.data || [])).catch(() => {})
  }, [])

  useEffect(() => { loadEmployees() }, [loadEmployees])

  const handleDelete = async () => {
    if (!deleteModal.employee) return
    setActionLoading(true)
    try {
      await deleteEmployee(deleteModal.employee.id)
      toast.success('Employee deleted')
      setDeleteModal({ open: false, employee: null })
      loadEmployees()
    } catch (err) {
      toast.error(extractApiError(err, 'Delete failed'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleStatusToggle = async () => {
    const emp = statusModal.employee
    if (!emp) return
    const nextStatus = emp.employment_status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    setActionLoading(true)
    try {
      await updateEmployeeStatus(emp.id, nextStatus)
      toast.success(`Employee marked ${nextStatus}`)
      setStatusModal({ open: false, employee: null })
      loadEmployees()
    } catch (err) {
      toast.error(extractApiError(err, 'Status update failed'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const params = buildParams()
      delete params.page
      delete params.per_page
      const res = await exportEmployees(params)
      downloadBlob(res.data, `employees_${new Date().toISOString().split('T')[0]}.csv`)
      toast.success('CSV exported')
    } catch (err) {
      toast.error(extractApiError(err, 'Export failed'))
    } finally {
      setExporting(false)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setDeptFilter('')
    setStatusFilter('all')
    setDateFrom('')
    setDateTo('')
    setSortBy('full_name')
    setOrder('asc')
    setPage(1)
  }

  const hasFilters = Boolean(search || deptFilter || statusFilter !== 'all' || dateFrom || dateTo)

  return (
    <PortalLayout title="Employee Directory">
      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Company Employee Directory</h2>
            <p className="section-subtitle">Search, filter, manage, and export your company roster</p>
          </div>
          <div className="directory-header-actions">
            <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={exporting}>
              <Download size={16} /> {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
            <Link to="/workspace/employees/new" className="btn btn-primary">
              <Plus size={16} /> Add Employee
            </Link>
          </div>
        </div>

        <div className="filters-bar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              aria-label="Search employees"
              className="search-input"
              placeholder="Search by name, email, Employee ID, or mobile..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
            {search && (
              <button type="button" className="search-clear" onClick={() => { setSearch(''); setPage(1) }}>
                <X size={14} />
              </button>
            )}
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => setFiltersOpen((p) => !p)}>
            <SlidersHorizontal size={16} /> Filters {hasFilters && <span className="filter-dot" />}
          </button>
        </div>

        {filtersOpen && (
          <div className="filters-panel">
            <select
              aria-label="Department filter"
              className="form-input filter-select"
              value={deptFilter}
              onChange={(e) => { setDeptFilter(e.target.value); setPage(1) }}
            >
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select
              aria-label="Status filter"
              className="form-input filter-select"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <input
              type="date"
              aria-label="Joining date from"
              className="form-input filter-select"
              title="Joined from"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1) }}
            />
            <input
              type="date"
              aria-label="Joining date to"
              className="form-input filter-select"
              title="Joined to"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1) }}
            />
            <select
              aria-label="Sort by"
              className="form-input filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="full_name">Sort: Name</option>
              <option value="employee_code">Sort: Employee ID</option>
              <option value="joining_date">Sort: Joining Date</option>
            </select>
            <select
              aria-label="Sort order"
              className="form-input filter-select"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
            {hasFilters && (
              <button type="button" className="btn btn-ghost" onClick={clearFilters}>
                <X size={14} /> Clear
              </button>
            )}
          </div>
        )}

        <div className="table-wrapper">
          {error ? (
            <div className="error-state">
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={loadEmployees}>Retry</button>
            </div>
          ) : (
            <>
              <table className="emp-table">
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Employee</th>
                    <th>Contact</th>
                    <th>Job Title</th>
                    <th>Department</th>
                    <th>Joining Date</th>
                    <th>Account</th>
                    <th>Employment</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={9} />)
                  ) : employees.length === 0 ? (
                    <tr>
                      <td colSpan={9}>
                        <div className="empty-state">
                          <Users size={44} color="var(--muted)" />
                          <h3>No employees found</h3>
                          <p>Try adjusting your search or filters.</p>
                          {hasFilters && <button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear Filters</button>}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    employees.map((emp) => (
                      <tr key={emp.id} className="emp-row">
                        <td><code>{emp.employee_code}</code></td>
                        <td>
                          <div className="emp-name-cell">
                            <AvatarInitials name={emp.full_name} size={34} />
                            <span className="emp-name-text">{emp.full_name}</span>
                          </div>
                        </td>
                        <td>
                          <div>{emp.email}</div>
                          <div className="text-muted" style={{ fontSize: '0.78rem' }}>{emp.mobile_number}</div>
                        </td>
                        <td>{emp.job_title}</td>
                        <td><span className="dept-badge">{emp.department?.name}</span></td>
                        <td className="text-muted">{formatDate(emp.joining_date)}</td>
                        <td>
                          <span className={`badge ${emp.account_active ? 'badge-success' : 'badge-danger'}`}>
                            {emp.account_active ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${emp.employment_status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                            {emp.employment_status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button type="button" className="action-btn" title="View" onClick={() => navigate(`/workspace/employees/${emp.id}`)}><Eye size={15} /></button>
                            <button type="button" className="action-btn" title="Edit" onClick={() => navigate(`/workspace/employees/${emp.id}/edit`)}><Pencil size={15} /></button>
                            <button type="button" className="action-btn" title="Toggle employment status" onClick={() => setStatusModal({ open: true, employee: emp })}>
                              {emp.employment_status === 'ACTIVE' ? <ToggleLeft size={15} /> : <ToggleRight size={15} />}
                            </button>
                            <button type="button" className="action-btn action-btn-danger" title="Delete" onClick={() => setDeleteModal({ open: true, employee: emp })}><Trash2 size={15} /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="mobile-cards">
                {loading ? <LoadingSpinner /> : employees.map((emp) => (
                  <div key={emp.id} className="mobile-card">
                    <div className="mobile-card-header">
                      <AvatarInitials name={emp.full_name} size={40} />
                      <div className="mobile-card-identity">
                        <div className="mobile-card-name">{emp.full_name}</div>
                        <div className="mobile-card-title">{emp.employee_code} · {emp.job_title}</div>
                      </div>
                      <span className={`badge ${emp.employment_status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                        {emp.employment_status}
                      </span>
                    </div>
                    <div className="mobile-card-body">
                      <div className="mobile-card-info"><span>Email:</span> {emp.email}</div>
                      <div className="mobile-card-info"><span>Mobile:</span> {emp.mobile_number}</div>
                      <div className="mobile-card-info"><span>Dept:</span> {emp.department?.name}</div>
                    </div>
                    <div className="mobile-card-actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(`/workspace/employees/${emp.id}`)}>View</button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(`/workspace/employees/${emp.id}/edit`)}>Edit</button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setStatusModal({ open: true, employee: emp })}>
                        {emp.employment_status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteModal({ open: true, employee: emp })}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>

              {!loading && employees.length > 0 && (
                <div className="pagination-bar">
                  <div className="pagination-info">
                    Showing {(pagination.page - 1) * pagination.per_page + 1}–
                    {Math.min(pagination.page * pagination.per_page, pagination.total)} of {pagination.total}
                  </div>
                  <div className="pagination-controls">
                    <button type="button" className="page-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                      <ChevronLeft size={16} />
                    </button>
                    <span className="page-btn page-btn-active">{page} / {pagination.total_pages}</span>
                    <button type="button" className="page-btn" disabled={page >= pagination.total_pages} onClick={() => setPage((p) => p + 1)}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <select className="per-page-select" value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1) }}>
                    {[5, 10, 25, 50].map((v) => <option key={v} value={v}>{v} per page</option>)}
                  </select>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, employee: null })}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Delete ${deleteModal.employee?.full_name} (${deleteModal.employee?.employee_code}) and their login account?`}
        confirmLabel="Delete"
        isLoading={actionLoading}
        isDanger
      />
      <ConfirmModal
        isOpen={statusModal.open}
        onClose={() => setStatusModal({ open: false, employee: null })}
        onConfirm={handleStatusToggle}
        title="Change Employment Status"
        message={`Set ${statusModal.employee?.full_name} to ${statusModal.employee?.employment_status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'}?`}
        confirmLabel="Confirm"
        isLoading={actionLoading}
        isDanger={statusModal.employee?.employment_status === 'ACTIVE'}
      />
    </PortalLayout>
  )
}
