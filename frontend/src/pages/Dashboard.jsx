import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  Search,
  SlidersHorizontal,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react'
import {
  deleteEmployee,
  exportEmployees,
  getEmployees,
  updateEmployeeStatus,
} from '../api/employeeApi'
import { getDepartments } from '../api/departmentApi'
import Layout from '../components/layout/Layout'
import EmployeeTable from '../components/employees/EmployeeTable'
import EmployeeCard from '../components/employees/EmployeeCard'
import ConfirmModal from '../components/common/ConfirmModal'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { downloadBlob } from '../utils/csvUtils'
import { extractApiError } from '../utils/errorUtils'
import { useDebounce } from '../hooks/useDebounce'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialDept = searchParams.get('department_id') || ''

  const [employees, setEmployees] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    total_pages: 1,
  })
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState(initialDept)
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [deleteModal, setDeleteModal] = useState({ open: false, employee: null })
  const [statusModal, setStatusModal] = useState({ open: false, employee: null })
  const [actionLoading, setActionLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    departments: 0,
  })

  const debouncedSearch = useDebounce(search, 400)

  const buildParams = useCallback(() => {
    const params = { page, per_page: perPage, sort_by: sortBy, order: sortOrder }
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
    if (deptFilter) params.department_id = deptFilter
    if (statusFilter !== 'all') params.status = statusFilter
    return params
  }, [page, perPage, sortBy, sortOrder, debouncedSearch, deptFilter, statusFilter])

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    setError(null)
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

  const fetchStats = useCallback(async () => {
    try {
      const [totalRes, activeRes, inactiveRes, deptRes] = await Promise.all([
        getEmployees({ page: 1, per_page: 1 }),
        getEmployees({ page: 1, per_page: 1, status: 'active' }),
        getEmployees({ page: 1, per_page: 1, status: 'inactive' }),
        getDepartments(),
      ])
      setStats({
        total: totalRes.data.total,
        active: activeRes.data.total,
        inactive: inactiveRes.data.total,
        departments: deptRes.data.length,
      })
      setDepartments(deptRes.data)
    } catch {
      // Directory error handler surfaces failures if backend is unreachable
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  useEffect(() => {
    fetchEmployees()
  }, [fetchEmployees])

  const handleSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleDeptChange = (value) => {
    setDeptFilter(value)
    setPage(1)
    if (value) {
      setSearchParams({ department_id: value }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  const handleStatusChange = (value) => {
    setStatusFilter(value)
    setPage(1)
  }

  const handleDelete = async () => {
    if (!deleteModal.employee) return
    setActionLoading(true)
    try {
      await deleteEmployee(deleteModal.employee.id)
      toast.success('Employee deleted successfully')
      setDeleteModal({ open: false, employee: null })
      await Promise.all([fetchEmployees(), fetchStats()])
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete employee'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleStatusToggle = async () => {
    const emp = statusModal.employee
    if (!emp) return
    setActionLoading(true)
    try {
      const nextStatus = !emp.is_active
      await updateEmployeeStatus(emp.id, nextStatus)
      toast.success(`Employee ${nextStatus ? 'activated' : 'deactivated'} successfully`)
      setStatusModal({ open: false, employee: null })
      await Promise.all([fetchEmployees(), fetchStats()])
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update status'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const params = { sort_by: sortBy, order: sortOrder }
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
      if (deptFilter) params.department_id = deptFilter
      if (statusFilter !== 'all') params.status = statusFilter
      const res = await exportEmployees(params)
      const filename = `employees_${new Date().toISOString().split('T')[0]}.csv`
      downloadBlob(res.data, filename)
      toast.success('CSV exported successfully')
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to export CSV'))
    } finally {
      setExporting(false)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setDeptFilter('')
    setStatusFilter('all')
    setSortBy('name')
    setSortOrder('asc')
    setPage(1)
    setSearchParams({}, { replace: true })
  }

  const hasFilters = Boolean(search || deptFilter || statusFilter !== 'all')

  const pageNumbers = () => {
    const pages = []
    const start = Math.max(1, page - 2)
    const end = Math.min(pagination.total_pages, page + 2)
    for (let i = start; i <= end; i += 1) {
      pages.push(i)
    }
    return pages
  }

  const statCards = [
    { label: 'Total Employees', value: stats.total, icon: <Users size={22} />, color: 'primary' },
    { label: 'Active Employees', value: stats.active, icon: <UserCheck size={22} />, color: 'success' },
    { label: 'Inactive Employees', value: stats.inactive, icon: <UserX size={22} />, color: 'danger' },
    { label: 'Total Departments', value: stats.departments, icon: <Building2 size={22} />, color: 'accent' },
  ]

  return (
    <Layout title="Dashboard" onSelectDepartment={handleDeptChange}>
      <section className="stats-grid" aria-label="Directory summary">
        {statCards.map((s) => (
          <div key={s.label} className={`stat-card stat-${s.color}`}>
            <div className="stat-icon">{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </section>

      <section className="directory-section" aria-label="Employee directory">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Employee Directory</h2>
            <p className="section-subtitle">Manage your private organization roster</p>
          </div>
          <div className="directory-header-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleExport}
              disabled={exporting}
            >
              <Download size={16} /> {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
            <Link to="/employees/new" className="btn btn-primary">
              <Plus size={16} /> Add Employee
            </Link>
          </div>
        </div>

        <div className="filters-bar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              aria-label="Search employees"
              placeholder="Search by employee name or email..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="search-input"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => handleSearchChange('')}
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-icon-text"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal size={16} />
            Filters
            {hasFilters && <span className="filter-dot" aria-hidden="true" />}
          </button>
        </div>

        {filtersOpen && (
          <div className="filters-panel">
            <select
              aria-label="Filter by department"
              className="form-input filter-select"
              value={deptFilter}
              onChange={(e) => handleDeptChange(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              className="form-input filter-select"
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              aria-label="Sort by"
              className="form-input filter-select"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value)
                setPage(1)
              }}
            >
              <option value="name">Sort: Employee Name</option>
              <option value="joining_date">Sort: Joining Date</option>
            </select>

            <select
              aria-label="Sort order"
              className="form-input filter-select"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value)
                setPage(1)
              }}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>

            {hasFilters && (
              <button type="button" className="btn btn-ghost" onClick={clearFilters}>
                <X size={14} /> Clear Filters
              </button>
            )}
          </div>
        )}

        <div className="table-wrapper">
          {error ? (
            <div className="error-state" role="alert">
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={fetchEmployees}>
                Retry
              </button>
            </div>
          ) : (
            <>
              <EmployeeTable
                employees={employees}
                loading={loading}
                hasFilters={hasFilters}
                onClearFilters={clearFilters}
                onView={(id) => navigate(`/employees/${id}`)}
                onEdit={(id) => navigate(`/employees/${id}/edit`)}
                onToggleStatus={(emp) => setStatusModal({ open: true, employee: emp })}
                onDelete={(emp) => setDeleteModal({ open: true, employee: emp })}
                skeletonCount={Math.min(5, perPage)}
              />

              <div className="mobile-cards">
                {loading ? (
                  <div className="text-center" style={{ padding: '2rem 0' }}>
                    <LoadingSpinner />
                  </div>
                ) : employees.length === 0 ? (
                  <div className="empty-state">
                    <Users size={48} color="var(--muted)" />
                    <h3>No employees found</h3>
                    <p>Try changing your search or filters.</p>
                    {hasFilters && (
                      <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                        Clear Filters
                      </button>
                    )}
                  </div>
                ) : (
                  employees.map((emp) => (
                    <EmployeeCard
                      key={emp.id}
                      emp={emp}
                      onView={(id) => navigate(`/employees/${id}`)}
                      onEdit={(id) => navigate(`/employees/${id}/edit`)}
                      onToggleStatus={(e) => setStatusModal({ open: true, employee: e })}
                      onDelete={(e) => setDeleteModal({ open: true, employee: e })}
                    />
                  ))
                )}
              </div>

              {!loading && employees.length > 0 && (
                <div className="pagination-bar">
                  <div className="pagination-info">
                    Showing {(pagination.page - 1) * pagination.per_page + 1}–
                    {Math.min(pagination.page * pagination.per_page, pagination.total)} of{' '}
                    {pagination.total} employees
                  </div>
                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="page-btn"
                      aria-label="Previous page"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    {pageNumbers().map((n) => (
                      <button
                        type="button"
                        key={n}
                        className={`page-btn ${n === page ? 'page-btn-active' : ''}`}
                        aria-current={n === page ? 'page' : undefined}
                        onClick={() => setPage(n)}
                      >
                        {n}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="page-btn"
                      aria-label="Next page"
                      onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                      disabled={page >= pagination.total_pages}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <select
                    aria-label="Rows per page"
                    className="per-page-select"
                    value={perPage}
                    onChange={(e) => {
                      setPerPage(Number(e.target.value))
                      setPage(1)
                    }}
                  >
                    {[5, 10, 25, 50].map((v) => (
                      <option key={v} value={v}>{v} per page</option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, employee: null })}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Are you sure you want to delete ${deleteModal.employee?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={actionLoading}
        isDanger
      />
      <ConfirmModal
        isOpen={statusModal.open}
        onClose={() => setStatusModal({ open: false, employee: null })}
        onConfirm={handleStatusToggle}
        title={statusModal.employee?.is_active ? 'Deactivate Employee' : 'Activate Employee'}
        message={`${statusModal.employee?.is_active ? 'Deactivate' : 'Activate'} ${statusModal.employee?.name}?`}
        confirmLabel={statusModal.employee?.is_active ? 'Deactivate' : 'Activate'}
        isLoading={actionLoading}
        isDanger={Boolean(statusModal.employee?.is_active)}
      />
    </Layout>
  )
}
