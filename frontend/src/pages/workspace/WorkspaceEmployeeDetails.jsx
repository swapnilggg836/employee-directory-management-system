import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import AvatarInitials from '../../components/employees/AvatarInitials'
import ConfirmModal from '../../components/common/ConfirmModal'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { deleteEmployee, getEmployee } from '../../api/workspaceApi'
import { formatDate, formatDateTime } from '../../utils/dateUtils'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function WorkspaceEmployeeDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [emp, setEmp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    getEmployee(id)
      .then((res) => setEmp(res.data))
      .catch((err) => toast.error(extractApiError(err, 'Employee not found')))
      .finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteEmployee(id)
      toast.success('Employee deleted')
      navigate('/workspace/employees')
    } catch (err) {
      toast.error(extractApiError(err, 'Delete failed'))
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <PortalLayout title="Employee Profile"><LoadingSpinner fullPage /></PortalLayout>
  if (!emp) return <PortalLayout title="Employee Profile"><div className="empty-state"><h3>Employee Not Found</h3><Link to="/workspace/employees" className="btn btn-primary">Back</Link></div></PortalLayout>

  return (
    <PortalLayout title="Employee Details">
      <div className="detail-page">
        <div className="detail-header">
          <button type="button" onClick={() => navigate('/workspace/employees')} className="btn btn-ghost">
            <ArrowLeft size={16} /> Back to Directory
          </button>
          <div className="detail-actions">
            <Link to={`/workspace/employees/${id}/edit`} className="btn btn-secondary">
              <Pencil size={16} /> Edit Employee
            </Link>
            <button type="button" onClick={() => setDeleteModal(true)} className="btn btn-danger">
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-profile">
            <AvatarInitials name={emp.full_name} size={76} />
            <div>
              <h2 className="detail-name">{emp.full_name}</h2>
              <p className="detail-title">{emp.job_title} · <code>{emp.employee_code}</code></p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className={`badge ${emp.employment_status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                  Employment: {emp.employment_status}
                </span>
                <span className={`badge ${emp.account_active ? 'badge-success' : 'badge-danger'}`}>
                  Login: {emp.account_active ? 'ACTIVE' : 'SUSPENDED'}
                </span>
              </div>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-item"><div><span className="detail-label">Email</span><span className="detail-value">{emp.email}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Mobile Number</span><span className="detail-value">{emp.mobile_number}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Department</span><span className="detail-value">{emp.department?.name}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Employee Type</span><span className="detail-value">{emp.employee_type || 'Full-Time'}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Joining Date</span><span className="detail-value">{formatDate(emp.joining_date)}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">First Login Completed</span><span className="detail-value">{emp.first_login_completed ? 'Yes' : 'Pending'}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Address</span><span className="detail-value">{emp.address || '—'}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Last Login</span><span className="detail-value">{formatDateTime(emp.last_login_at)}</span></div></div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Delete ${emp.full_name} (${emp.employee_code}) and their login account?`}
        confirmLabel="Delete"
        isLoading={deleting}
        isDanger
      />
    </PortalLayout>
  )
}
