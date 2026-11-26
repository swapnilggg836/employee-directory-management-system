import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Mail,
  Pencil,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from 'lucide-react'
import { deleteEmployee, getEmployee, updateEmployeeStatus } from '../api/employeeApi'
import Layout from '../components/layout/Layout'
import AvatarInitials from '../components/employees/AvatarInitials'
import StatusBadge from '../components/employees/StatusBadge'
import ConfirmModal from '../components/common/ConfirmModal'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { formatDate, formatDateTime } from '../utils/dateUtils'
import { extractApiError } from '../utils/errorUtils'
import toast from 'react-hot-toast'

export default function EmployeeDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState(null)
  const [deleteModal, setDeleteModal] = useState(false)
  const [statusModal, setStatusModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchEmployee = () => {
    setLoading(true)
    setError(null)
    getEmployee(id)
      .then((res) => setEmployee(res.data))
      .catch((err) => {
        if (err.response?.status === 404) {
          setNotFound(true)
        } else {
          setError(extractApiError(err, 'Failed to load employee details'))
        }
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchEmployee()
  }, [id])

  const handleDelete = async () => {
    setActionLoading(true)
    try {
      await deleteEmployee(id)
      toast.success('Employee deleted successfully')
      navigate('/')
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete employee'))
    } finally {
      setActionLoading(false)
      setDeleteModal(false)
    }
  }

  const handleStatusToggle = async () => {
    setActionLoading(true)
    try {
      const res = await updateEmployeeStatus(id, !employee.is_active)
      setEmployee(res.data)
      toast.success(`Employee ${res.data.is_active ? 'activated' : 'deactivated'} successfully`)
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update employee status'))
    } finally {
      setActionLoading(false)
      setStatusModal(false)
    }
  }

  if (loading) {
    return (
      <Layout title="Employee Details">
        <LoadingSpinner fullPage />
      </Layout>
    )
  }

  if (notFound) {
    return (
      <Layout title="Employee Not Found">
        <div className="empty-state">
          <h2>404 — Employee Not Found</h2>
          <p>This employee record does not exist or you do not have permission to view it.</p>
          <Link to="/" className="btn btn-primary">Back to Directory</Link>
        </div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout title="Employee Details">
        <div className="error-state">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={fetchEmployee}>Retry</button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Employee Details">
      <div className="detail-page">
        <div className="detail-header">
          <button type="button" onClick={() => navigate('/')} className="btn btn-ghost">
            <ArrowLeft size={16} /> Back to Directory
          </button>
          <div className="detail-actions">
            <Link to={`/employees/${id}/edit`} className="btn btn-secondary">
              <Pencil size={16} /> Edit Employee
            </Link>
            <button type="button" onClick={() => setStatusModal(true)} className="btn btn-secondary">
              {employee.is_active ? <ToggleLeft size={16} /> : <ToggleRight size={16} />}
              {employee.is_active ? 'Deactivate' : 'Activate'}
            </button>
            <button type="button" onClick={() => setDeleteModal(true)} className="btn btn-danger">
              <Trash2 size={16} /> Delete Employee
            </button>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-profile">
            <AvatarInitials name={employee.name} size={80} />
            <div>
              <h2 className="detail-name">{employee.name}</h2>
              <p className="detail-title">{employee.job_title}</p>
              <StatusBadge isActive={employee.is_active} />
            </div>
          </div>
          <div className="detail-grid">
            <div className="detail-item">
              <Mail size={16} />
              <div>
                <span className="detail-label">Email</span>
                <span className="detail-value">{employee.email}</span>
              </div>
            </div>
            <div className="detail-item">
              <Building2 size={16} />
              <div>
                <span className="detail-label">Department</span>
                <span className="detail-value">{employee.department?.name || '—'}</span>
              </div>
            </div>
            <div className="detail-item">
              <Briefcase size={16} />
              <div>
                <span className="detail-label">Job Title</span>
                <span className="detail-value">{employee.job_title}</span>
              </div>
            </div>
            <div className="detail-item">
              <Calendar size={16} />
              <div>
                <span className="detail-label">Joining Date</span>
                <span className="detail-value">{formatDate(employee.joining_date)}</span>
              </div>
            </div>
            <div className="detail-item">
              <Clock size={16} />
              <div>
                <span className="detail-label">Record Created</span>
                <span className="detail-value">{formatDateTime(employee.created_at)}</span>
              </div>
            </div>
            <div className="detail-item">
              <Clock size={16} />
              <div>
                <span className="detail-label">Last Updated</span>
                <span className="detail-value">{formatDateTime(employee.updated_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Are you sure you want to delete ${employee.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={actionLoading}
        isDanger
      />
      <ConfirmModal
        isOpen={statusModal}
        onClose={() => setStatusModal(false)}
        onConfirm={handleStatusToggle}
        title={employee.is_active ? 'Deactivate Employee' : 'Activate Employee'}
        message={`${employee.is_active ? 'Deactivate' : 'Activate'} ${employee.name}?`}
        confirmLabel={employee.is_active ? 'Deactivate' : 'Activate'}
        isLoading={actionLoading}
        isDanger={employee.is_active}
      />
    </Layout>
  )
}
