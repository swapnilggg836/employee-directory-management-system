import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Building2, Calendar, IdCard, KeyRound, UserCircle } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import AvatarInitials from '../../components/employees/AvatarInitials'
import { getEmployeeDashboard } from '../../api/employeePortalApi'
import { formatDate } from '../../utils/dateUtils'
import { extractApiError } from '../../utils/errorUtils'

export default function EmployeeDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    getEmployeeDashboard()
      .then((res) => setData(res.data))
      .catch((err) => setError(extractApiError(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) return <PortalLayout title="Employee Dashboard"><LoadingSpinner fullPage /></PortalLayout>
  if (error) {
    return (
      <PortalLayout title="Employee Dashboard">
        <div className="error-state">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={load}>Retry</button>
        </div>
      </PortalLayout>
    )
  }

  const emp = data.employee

  return (
    <PortalLayout title="Employee Dashboard">
      <div className="detail-card" style={{ marginBottom: '1.5rem' }}>
        <div className="detail-profile">
          <AvatarInitials name={emp.full_name} size={76} />
          <div>
            <h2 className="detail-name">Welcome, {emp.full_name}</h2>
            <p className="detail-title">
              {emp.job_title} · {data.company?.company_name}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="dept-badge">{emp.employee_code}</span>
              <span className={`badge ${emp.employment_status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                {emp.employment_status}
              </span>
            </div>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-item"><IdCard size={18} /><div><span className="detail-label">Employee ID</span><span className="detail-value">{emp.employee_code}</span></div></div>
          <div className="detail-item"><Briefcase size={18} /><div><span className="detail-label">Job Title</span><span className="detail-value">{emp.job_title}</span></div></div>
          <div className="detail-item"><Building2 size={18} /><div><span className="detail-label">Department</span><span className="detail-value">{data.department?.name}</span></div></div>
          <div className="detail-item"><Calendar size={18} /><div><span className="detail-label">Joining Date</span><span className="detail-value">{formatDate(emp.joining_date)}</span></div></div>
        </div>
      </div>

      <div className="grid-3">
        <Link to="/employee/profile" className="info-card">
          <div className="info-card-icon"><UserCircle size={20} /></div>
          <h3>My Profile</h3>
          <p>View your profile and update permitted personal contact information.</p>
        </Link>
        <Link to="/employee/department" className="info-card">
          <div className="info-card-icon"><Building2 size={20} /></div>
          <h3>My Department</h3>
          <p>Inspect your assigned department details and organization role.</p>
        </Link>
        <Link to="/employee/change-password" className="info-card">
          <div className="info-card-icon"><KeyRound size={20} /></div>
          <h3>Security &amp; Password</h3>
          <p>Keep your EmployeeHub login credentials protected.</p>
        </Link>
      </div>
    </PortalLayout>
  )
}
